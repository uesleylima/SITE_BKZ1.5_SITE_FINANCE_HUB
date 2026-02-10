import { supabase } from '../lib/customSupabaseClient';

const BUCKET_NAME = 'opportunity-uploads';

export const opportunityManagementService = {
  // --- File Management ---
  async uploadFile(file, category, userId) {
    try {
      const fileExt = file.name.split('.').pop();
      // Clean filename to avoid special characters issues
      const cleanFileName = file.name.replace(/[^a-zA-Z0-9.]/g, '_');
      const fileName = `${category}/${Date.now()}_${cleanFileName}`;

      // 1. Upload to Storage
      // Explicitly setting upsert to false to prevent accidental overwrites
      const { error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(fileName);

      // 2. Record in Database
      const { data, error: dbError } = await supabase
        .from('opportunity_uploads')
        .insert({
          category,
          file_name: file.name,
          file_path: fileName,
          file_type: file.type,
          file_size: file.size,
          uploaded_by: userId
        })
        .select()
        .single();

      if (dbError) {
        // If DB insert fails, try to clean up the uploaded file to avoid orphans
        console.error("DB Insert failed, cleaning up storage...", dbError);
        await supabase.storage.from(BUCKET_NAME).remove([fileName]);
        throw dbError;
      }

      return { ...data, publicUrl };
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  },

  async deleteFile(uploadId, filePath) {
    try {
      // 1. Remove from Storage
      const { error: storageError } = await supabase.storage
        .from(BUCKET_NAME)
        .remove([filePath]);

      if (storageError) {
        console.warn('Storage delete warning:', storageError);
        // Continue to delete DB record even if storage fails (might be already gone)
      }

      // 2. Remove from Database
      const { error: dbError } = await supabase
        .from('opportunity_uploads')
        .delete()
        .eq('id', uploadId);

      if (dbError) throw dbError;

      return true;
    } catch (error) {
      console.error('Error deleting file:', error);
      throw error;
    }
  },

  async getUploadsByCategory(category) {
    const { data, error } = await supabase
      .from('opportunity_uploads')
      .select('*')
      .eq('category', category)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  // --- Opportunity CRUD ---
  async getOpportunities(category) {
    const { data, error } = await supabase
      .from('investment_opportunities')
      .select('*')
      .eq('category', category)
      .order('priority', { ascending: false });

    if (error) throw error;
    return data;
  },

  async createOpportunity(opportunityData) {
    const { data, error } = await supabase
      .from('investment_opportunities')
      .insert(opportunityData)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateOpportunity(id, updates) {
    const { data, error } = await supabase
      .from('investment_opportunities')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteOpportunity(id) {
    const { error } = await supabase
      .from('investment_opportunities')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  },

  // --- Publication & Workflow ---
  async toggleOpportunityStatus(id, isActive) {
    return this.updateOpportunity(id, { is_active: isActive });
  },

  async publishAllInCategory(category, userId) {
    try {
      // 1. Get all active items for snapshot
      const { data: activeItems } = await supabase
        .from('investment_opportunities')
        .select('*')
        .eq('category', category)
        .eq('is_active', true);

      // 2. Create publication record
      const { data, error } = await supabase
        .from('opportunity_publications')
        .insert({
          category,
          published_by: userId,
          items_count: activeItems?.length || 0,
          snapshot_data: activeItems
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error publishing category:', error);
      throw error;
    }
  },

  async getPublicationHistory(category) {
    const { data, error } = await supabase
      .from('opportunity_publications')
      .select('*, profiles(email)') // Assuming profiles has email or joining with users
      .eq('category', category)
      .order('published_at', { ascending: false })
      .limit(10);

    if (error) throw error;
    return data;
  }
};