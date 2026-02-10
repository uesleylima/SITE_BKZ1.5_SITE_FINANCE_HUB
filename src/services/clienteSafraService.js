import { supabase } from '@/lib/customSupabaseClient';

export const clienteSafraService = {
  // --- Activities ---
  async getActivities(userId) {
    const { data, error } = await supabase
      .from('client_bkz_safra_activities')
      .select('*')
      .eq('user_id', userId)
      .order('activity_date', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async createActivity(activityData) {
    const { data, error } = await supabase
      .from('client_bkz_safra_activities')
      .insert([activityData])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // --- Appointments ---
  async getAppointments(userId) {
    const { data, error } = await supabase
      .from('client_bkz_appointments')
      .select('*')
      .eq('user_id', userId)
      .order('date_time', { ascending: true });
    
    if (error) throw error;
    return data;
  },

  async createAppointment(appointmentData) {
    const { data, error } = await supabase
      .from('client_bkz_appointments')
      .insert([appointmentData])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // --- Requests ---
  async getRequests(userId) {
    const { data, error } = await supabase
      .from('client_bkz_requests')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async sendRequest(requestData) {
    const { data, error } = await supabase
      .from('client_bkz_requests')
      .insert([requestData])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // --- NPS ---
  async sendNPS(npsData) {
    const { data, error } = await supabase
      .from('client_bkz_nps')
      .insert([npsData])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // --- Preferences ---
  async getPreferences(userId) {
    const { data, error } = await supabase
      .from('preferencias_atendimento')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    
    if (error) throw error;
    return data;
  },

  async savePreferences(preferencesData) {
    // Check if exists first to decide insert or update, 
    // or use upsert if constraint exists. Assuming user_id unique policy effectively
    
    // We can use upsert on ID if we have it, or select then update/insert
    const { user_id } = preferencesData;
    
    const existing = await this.getPreferences(user_id);
    
    let result;
    if (existing) {
      result = await supabase
        .from('preferencias_atendimento')
        .update(preferencesData)
        .eq('id', existing.id)
        .select()
        .single();
    } else {
      result = await supabase
        .from('preferencias_atendimento')
        .insert([preferencesData])
        .select()
        .single();
    }

    if (result.error) throw result.error;
    return result.data;
  }
};