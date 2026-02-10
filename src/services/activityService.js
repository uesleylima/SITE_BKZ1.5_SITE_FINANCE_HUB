import { supabase } from '@/lib/customSupabaseClient';

export const activityService = {
  async getActivities({ 
    page = 1, 
    limit = 10, 
    type, 
    userId, 
    jornadaId, 
    clienteId,
    period, 
    search 
  } = {}) {
    let query = supabase
      .from('activities')
      .select(`
        *,
        user:user_id (email)
      `, { count: 'exact' })
      .is('deleted_at', null)
      .order('created_at', { ascending: false });

    // Filters
    if (type) query = query.eq('type', type);
    if (userId) query = query.eq('user_id', userId);
    if (jornadaId) query = query.eq('jornada_id', jornadaId);
    if (clienteId) query = query.eq('cliente_id', clienteId);
    
    if (search) {
      query = query.or(`description.ilike.%${search}%,type.ilike.%${search}%`);
    }

    if (period) {
      const now = new Date();
      let startDate = new Date();
      
      switch(period) {
        case 'hoje': startDate.setHours(0,0,0,0); break;
        case 'semana': startDate.setDate(now.getDate() - 7); break;
        case 'mes': startDate.setMonth(now.getMonth() - 1); break;
      }
      
      if (period !== 'todos') {
        query = query.gte('created_at', startDate.toISOString());
      }
    }

    // Pagination
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    
    const { data, count, error } = await query.range(from, to);
    
    if (error) throw error;
    
    return { data, count };
  },

  async createActivity(activity) {
    const { data, error } = await supabase
      .from('activities')
      .insert([{
        ...activity,
        created_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getRecentActivities(limit = 5) {
    const { data, error } = await supabase
      .from('activities')
      .select('*')
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data;
  },

  subscribeToActivities(callback) {
    return supabase
      .channel('activities_channel')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'activities' },
        (payload) => callback(payload.new)
      )
      .subscribe();
  }
};