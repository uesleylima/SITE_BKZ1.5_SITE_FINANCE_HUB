import { supabase } from '@/lib/customSupabaseClient';

/**
 * Service for System Alerts (higher priority than notifications)
 */
export const alertService = {
  
  async createAlert(alert) {
    const { data, error } = await supabase
      .from('system_alerts')
      .insert([{
        user_id: alert.userId,
        type: alert.type,
        severity: alert.severity || 'medium',
        title: alert.title,
        message: alert.message,
        data: alert.data || {},
        status: 'active'
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getAlerts(userId, filters = {}) {
    let query = supabase
      .from('system_alerts')
      .select('*')
      .eq('user_id', userId)
      .is('deleted_at', null)
      .order('severity', { ascending: false }) // Critical first
      .order('created_at', { ascending: false });

    if (filters.status) query = query.eq('status', filters.status);
    if (filters.severity) query = query.eq('severity', filters.severity);

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  async resolveAlert(alertId, resolvedBy) {
    const { error } = await supabase
      .from('system_alerts')
      .update({ 
        status: 'resolved', 
        resolved_at: new Date().toISOString(),
        resolved_by: resolvedBy
      })
      .eq('id', alertId);
    if (error) throw error;
  },

  async ignoreAlert(alertId) {
    const { error } = await supabase
      .from('system_alerts')
      .update({ status: 'ignored' })
      .eq('id', alertId);
    if (error) throw error;
  },

  async countUnresolved(userId) {
    const { count, error } = await supabase
      .from('system_alerts')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('status', 'active');
      
    if (error) throw error;
    return count;
  }
};