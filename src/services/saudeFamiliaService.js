
import { supabase } from '@/lib/customSupabaseClient';

export const saudeFamiliaService = {
  // --- Households ---
  async getHousehold(userId) {
    // Try to find existing household or create default
    let { data, error } = await supabase
      .from('households')
      .select('*')
      .eq('user_id', userId)
      .limit(1)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      const { data: newData, error: createError } = await supabase
        .from('households')
        .insert([{ user_id: userId, name: 'Minha Família' }])
        .select()
        .single();
      
      if (createError) throw createError;
      data = newData;
    }
    return data;
  },

  // --- Members ---
  async getHouseholdMembers(householdId) {
    const { data, error } = await supabase
      .from('household_members')
      .select('*')
      .eq('household_id', householdId)
      .order('created_at', { ascending: true });
    
    if (error) throw error;
    return data || [];
  },

  async addHouseholdMember(householdId, data) {
    const { data: user } = await supabase.auth.getUser();
    const { data: result, error } = await supabase
      .from('household_members')
      .insert([{ ...data, household_id: householdId, user_id: user.user.id }])
      .select()
      .single();

    if (error) throw error;
    return result;
  },

  async updateHouseholdMember(memberId, data) {
    const { data: result, error } = await supabase
      .from('household_members')
      .update(data)
      .eq('id', memberId)
      .select()
      .single();

    if (error) throw error;
    return result;
  },

  async deleteHouseholdMember(memberId) {
    const { error } = await supabase
      .from('household_members')
      .delete()
      .eq('id', memberId);

    if (error) throw error;
    return true;
  },

  // --- Health Plan ---
  async getHealthPlanPreferences(userId) {
    const { data, error } = await supabase
      .from('health_plan_preferences')
      .select('*')
      .eq('user_id', userId)
      .limit(1)
      .maybeSingle();
    
    if (error) throw error;
    return data;
  },

  async saveHealthPlanPreferences(userId, data) {
    // Upsert logic handled by frontend checking if id exists, 
    // but simpler to use upsert with user_id if unique constraint existed.
    // Here we'll just check if it exists or create
    const existing = await this.getHealthPlanPreferences(userId);
    
    if (existing) {
      const { data: result, error } = await supabase
        .from('health_plan_preferences')
        .update(data)
        .eq('id', existing.id)
        .select()
        .single();
      if (error) throw error;
      return result;
    } else {
      // Get household id first
      const household = await this.getHousehold(userId);
      const { data: result, error } = await supabase
        .from('health_plan_preferences')
        .insert([{ ...data, user_id: userId, household_id: household.id }])
        .select()
        .single();
      if (error) throw error;
      return result;
    }
  },

  // --- Insurance ---
  async getInsurancePolicies(householdId) {
    const { data, error } = await supabase
      .from('insurance_policies')
      .select('*')
      .eq('household_id', householdId)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  async addInsurancePolicy(householdId, data) {
    const { data: user } = await supabase.auth.getUser();
    const { data: result, error } = await supabase
      .from('insurance_policies')
      .insert([{ ...data, household_id: householdId, user_id: user.user.id }])
      .select()
      .single();
    
    if (error) throw error;
    return result;
  },

  async updateInsurancePolicy(policyId, data) {
    const { data: result, error } = await supabase
      .from('insurance_policies')
      .update(data)
      .eq('id', policyId)
      .select()
      .single();
    
    if (error) throw error;
    return result;
  },

  async deleteInsurancePolicy(policyId) {
    const { error } = await supabase
      .from('insurance_policies')
      .delete()
      .eq('id', policyId);
    
    if (error) throw error;
    return true;
  },

  // --- Education Goals ---
  async getEducationGoals(householdId) {
    const { data, error } = await supabase
      .from('education_goals')
      .select('*, household_members(name)')
      .eq('household_id', householdId)
      .order('target_date', { ascending: true });
    
    if (error) throw error;
    return data || [];
  },

  async addEducationGoal(householdId, data) {
    const { data: user } = await supabase.auth.getUser();
    const { data: result, error } = await supabase
      .from('education_goals')
      .insert([{ ...data, household_id: householdId, user_id: user.user.id }])
      .select()
      .single();
    
    if (error) throw error;
    return result;
  },

  async updateEducationGoal(goalId, data) {
    const { data: result, error } = await supabase
      .from('education_goals')
      .update(data)
      .eq('id', goalId)
      .select()
      .single();
    
    if (error) throw error;
    return result;
  },

  async deleteEducationGoal(goalId) {
    const { error } = await supabase
      .from('education_goals')
      .delete()
      .eq('id', goalId);
    
    if (error) throw error;
    return true;
  },

  // --- Documents & Succession ---
  async getDocuments(householdId) {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('household_id', householdId)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  async uploadDocument(householdId, file, metaData) {
    const { data: user } = await supabase.auth.getUser();
    const userId = user.user.id;
    const timestamp = Date.now();
    const filePath = `${userId}/uploads/${timestamp}_${file.name.replace(/[^a-zA-Z0-9]/g, '_')}`;

    const { error: uploadError } = await supabase.storage
      .from('hf_documents')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    // Create DB record
    const { data: result, error: dbError } = await supabase
      .from('documents')
      .insert([{
        ...metaData,
        household_id: householdId,
        user_id: userId,
        file_path: filePath,
        file_url: filePath // In a private bucket, we use path to download later
      }])
      .select()
      .single();

    if (dbError) throw dbError;
    return result;
  },

  async deleteDocument(documentId, filePath) {
     // Delete from Storage
     if (filePath) {
        await supabase.storage
          .from('hf_documents')
          .remove([filePath]);
     }

     // Delete from DB
     const { error } = await supabase
      .from('documents')
      .delete()
      .eq('id', documentId);
    
    if (error) throw error;
    return true;
  },

  async getBeneficiaries(householdId) {
    const { data, error } = await supabase
      .from('beneficiaries')
      .select('*')
      .eq('household_id', householdId)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  async addBeneficiary(householdId, data) {
    const { data: user } = await supabase.auth.getUser();
    const { data: result, error } = await supabase
      .from('beneficiaries')
      .insert([{ ...data, household_id: householdId, user_id: user.user.id }])
      .select()
      .single();
    
    if (error) throw error;
    return result;
  },

  async updateBeneficiary(beneficiaryId, data) {
    const { data: result, error } = await supabase
      .from('beneficiaries')
      .update(data)
      .eq('id', beneficiaryId)
      .select()
      .single();
    
    if (error) throw error;
    return result;
  },

  async deleteBeneficiary(beneficiaryId) {
    const { error } = await supabase
      .from('beneficiaries')
      .delete()
      .eq('id', beneficiaryId);
    
    if (error) throw error;
    return true;
  },

  // --- Calendar ---
  async getHealthCalendarEvents(householdId) {
    const { data, error } = await supabase
      .from('health_calendar_events')
      .select('*, household_members(name)')
      .eq('household_id', householdId)
      .order('event_date', { ascending: true });
    
    if (error) throw error;
    return data || [];
  },

  async addHealthCalendarEvent(householdId, data) {
    const { data: user } = await supabase.auth.getUser();
    const { data: result, error } = await supabase
      .from('health_calendar_events')
      .insert([{ ...data, household_id: householdId, user_id: user.user.id }])
      .select()
      .single();
    
    if (error) throw error;
    return result;
  },

  async updateHealthCalendarEvent(eventId, data) {
    const { data: result, error } = await supabase
      .from('health_calendar_events')
      .update(data)
      .eq('id', eventId)
      .select()
      .single();
    
    if (error) throw error;
    return result;
  },

  async deleteHealthCalendarEvent(eventId) {
    const { error } = await supabase
      .from('health_calendar_events')
      .delete()
      .eq('id', eventId);
    
    if (error) throw error;
    return true;
  }
};
