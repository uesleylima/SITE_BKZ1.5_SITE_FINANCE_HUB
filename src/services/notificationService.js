import { supabase } from '@/lib/customSupabaseClient';
import { inAppProvider } from './providers/inAppProvider';

export const notificationService = {
  // --- Core Methods ---
  
  async createNotification(notification) {
    if (!notification.userId) {
        console.error("Cannot create notification: missing userId");
        return;
    }

    try {
        // 1. Check user settings before sending
        const settings = await this.getSettings(notification.userId);
        
        const promises = [];

        // 2. Dispatch to appropriate providers
        if (settings?.in_app_enabled) {
          promises.push(inAppProvider.send(
            notification.userId, 
            notification.title, 
            notification.message, 
            notification.data,
            notification.category
          ));
        }

        await Promise.allSettled(promises);
    } catch (error) {
        console.error("Failed to create notification:", error);
    }
  },

  async getNotifications(userId, filters = {}) {
    if (!userId) return [];

    let query = supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .is('deleted_at', null)
      .order('created_at', { ascending: false });

    if (filters.status) query = query.eq('status', filters.status);
    if (filters.category) query = query.eq('category', filters.category);
    if (filters.limit) query = query.limit(filters.limit);

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  async markAsRead(notificationId) {
    if (!notificationId) return;
    return inAppProvider.markAsRead(notificationId);
  },

  async markAllAsRead(userId) {
    if (!userId) return;
    const { error } = await supabase
      .from('notifications')
      .update({ status: 'read', read_at: new Date().toISOString() })
      .eq('user_id', userId)
      .eq('status', 'pending');
    if (error) throw error;
  },

  async deleteNotification(notificationId) {
    if (!notificationId) return;
    const { error } = await supabase
      .from('notifications')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', notificationId);
    if (error) throw error;
  },

  // --- Settings ---

  async getSettings(userId) {
    if (!userId) return null;

    const { data, error } = await supabase
      .from('notification_settings')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (!data && !error) {
      // Create default settings if not exists
      const { data: newData, error: newError } = await supabase
        .from('notification_settings')
        .insert([{ user_id: userId }])
        .select()
        .single();
      if (newError) {
          console.error("Error creating default notification settings:", newError);
          return { in_app_enabled: true }; // Fallback default
      }
      return newData;
    }

    if (error) {
        console.error("Error fetching notification settings:", error);
        return { in_app_enabled: true }; // Fallback
    }
    return data;
  },

  async updateSettings(userId, settings) {
    if (!userId) return;
    const { data, error } = await supabase
      .from('notification_settings')
      .update(settings)
      .eq('user_id', userId)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
};