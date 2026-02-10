import { supabase } from '@/lib/customSupabaseClient';

/**
 * Alert Manager Utility
 * Handles creation, deletion, and retrieval of alerts.
 */

export const ALERT_TYPES = {
  PRICE_TARGET: 'Preço Alvo',
  PRICE_STOP: 'Stop Loss',
  CATALYST_DATE: 'Data Catalisador',
  SCORE_CHANGE: 'Mudança de Score',
  COMPATIBILITY_CHANGE: 'Mudança Compatibilidade',
  CUSTOM: 'Personalizado'
};

export const createAlert = async (userId, opportunityId, alertType, triggerValue, notificationMethod = 'in-app') => {
  try {
    const { data, error } = await supabase
      .from('user_alerts')
      .insert({
        user_id: userId,
        opportunity_id: opportunityId,
        alert_type: alertType,
        trigger_value: triggerValue,
        notification_method: notificationMethod,
        is_active: true
      })
      .select()
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Error creating alert:', error);
    return { success: false, error };
  }
};

export const deleteAlert = async (alertId) => {
  try {
    const { error } = await supabase
      .from('user_alerts')
      .delete()
      .eq('id', alertId);

    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error('Error deleting alert:', error);
    return { success: false, error };
  }
};

export const getUserAlerts = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('user_alerts')
      .select(`
        *,
        opportunities (ticker, name)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Error fetching alerts:', error);
    return { success: false, error };
  }
};

export const getOpportunityAlerts = async (userId, opportunityId) => {
  try {
    const { data, error } = await supabase
      .from('user_alerts')
      .select('*')
      .eq('user_id', userId)
      .eq('opportunity_id', opportunityId);

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Error fetching opportunity alerts:', error);
    return { success: false, error };
  }
};