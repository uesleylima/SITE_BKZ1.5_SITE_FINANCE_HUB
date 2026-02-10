import { supabase } from '@/lib/customSupabaseClient';

export const inAppProvider = {
  async send(userId, title, message, data = {}, category = 'system') {
    try {
      const { data: notification, error } = await supabase
        .from('notifications')
        .insert([{
          user_id: userId,
          type: 'in_app',
          category,
          title,
          message,
          data,
          status: 'pending' // pending until processed by realtime or viewed
        }])
        .select()
        .single();

      if (error) throw error;
      return notification;
    } catch (error) {
      console.error('InApp Provider Error:', error);
      throw error;
    }
  },

  async markAsRead(notificationId) {
    const { error } = await supabase
      .from('notifications')
      .update({ 
        status: 'read', 
        read_at: new Date().toISOString() 
      })
      .eq('id', notificationId);
    
    if (error) throw error;
  },

  async getNotifications(userId, limit = 50) {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .eq('type', 'in_app')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data;
  }
};