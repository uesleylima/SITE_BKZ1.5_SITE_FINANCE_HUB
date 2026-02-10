import { supabase } from '@/lib/customSupabaseClient';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/jpg',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

export const irDocumentService = {
  async uploadDocument(file, category, userId) {
    try {
      // 1. Validation
      if (!file) throw new Error('Nenhum arquivo selecionado');
      if (file.size > MAX_FILE_SIZE) throw new Error('O arquivo excede o limite de 10MB');
      if (!ALLOWED_TYPES.includes(file.type)) throw new Error('Tipo de arquivo não suportado');
      if (!userId) throw new Error('Usuário não autenticado');

      // 2. Upload to Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}/${category}/${Date.now()}.${fileExt}`;
      
      const { data: storageData, error: storageError } = await supabase.storage
        .from('ir_documentos')
        .upload(fileName, file, {
          upsert: false
        });

      if (storageError) throw storageError;

      // 3. Save Metadata to DB
      const { data: dbData, error: dbError } = await supabase
        .from('ir_documents')
        .insert([{
          user_id: userId,
          category: category,
          file_name: file.name,
          file_path: storageData.path,
          file_size: file.size,
          file_type: file.type,
          created_at: new Date().toISOString(),
          tax_year: new Date().getFullYear() // Required by schema
        }])
        .select()
        .single();

      if (dbError) {
        // Cleanup storage if DB insert fails
        await supabase.storage.from('ir_documentos').remove([fileName]);
        throw dbError;
      }

      return { success: true, data: dbData };
    } catch (error) {
      console.error('Error uploading document:', error);
      return { success: false, error: error.message };
    }
  },

  async deleteDocument(documentId) {
    try {
      // 1. Fetch document metadata to get path
      const { data: doc, error: fetchError } = await supabase
        .from('ir_documents')
        .select('file_path')
        .eq('id', documentId)
        .single();

      if (fetchError) throw fetchError;
      if (!doc) throw new Error('Documento não encontrado');

      // 2. Delete from Storage
      if (doc.file_path) {
        const { error: storageError } = await supabase.storage
          .from('ir_documentos')
          .remove([doc.file_path]);
        
        if (storageError) console.warn('Warning: Could not delete file from storage', storageError);
      }

      // 3. Delete from DB
      const { error: dbError } = await supabase
        .from('ir_documents')
        .delete()
        .eq('id', documentId);

      if (dbError) throw dbError;

      return { success: true };
    } catch (error) {
      console.error('Error deleting document:', error);
      return { success: false, error: error.message };
    }
  },

  async listDocuments(userId, category = null) {
    try {
      let query = supabase
        .from('ir_documents')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      
      if (category) {
        query = query.eq('category', category);
      }

      const { data, error } = await query;
      if (error) throw error;
      return { success: true, data: data || [] };
    } catch (error) {
      console.error('Error listing documents:', error);
      return { success: false, error: error.message };
    }
  },

  async getDocumentUrl(documentId) {
    try {
      const { data: doc, error } = await supabase
        .from('ir_documents')
        .select('file_path')
        .eq('id', documentId)
        .single();
        
      if (error || !doc) throw error || new Error('Documento não encontrado');

      // Assuming for now we want a directly accessible URL if policies allow read, 
      // or signed URL if private. Let's use signed URL for security as bucket is private.
      
      const { data: signedData, error: signedError } = await supabase.storage
        .from('ir_documentos')
        .createSignedUrl(doc.file_path, 3600);
        
      if (signedError) throw signedError;

      return { success: true, url: signedData.signedUrl };
    } catch (error) {
      console.error('Error getting document URL:', error);
      return { success: false, error: error.message };
    }
  },

  async countDocumentsByCategory(userId) {
    try {
       const { data, error } = await supabase
        .from('ir_documents')
        .select('category');
        
       if (error) throw error;
       
       const counts = {};
       data.forEach(d => {
           counts[d.category] = (counts[d.category] || 0) + 1;
       });
       
       return { success: true, counts };
    } catch (error) {
        return { success: false, error: error.message };
    }
  }
};