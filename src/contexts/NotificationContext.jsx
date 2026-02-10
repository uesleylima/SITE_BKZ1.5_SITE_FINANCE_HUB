
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { notificationService } from '@/services/notificationService';
import { alertService } from '@/services/alertService';
import { useToast } from '@/components/ui/use-toast';

const NotificationContext = createContext({});

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [notifications, setNotifications] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unresolvedAlertCount, setUnresolvedAlertCount] = useState(0);
  const [loading, setLoading] = useState(true);
  
  // Use a ref to track if component is mounted to prevent state updates on unmount
  const isMounted = useRef(true);

  // Task 6: Cleanup Pattern
  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  // Task 2: Fix Circular Dependencies - Use user?.id instead of user object
  // Task 6: Ensure cleanups
  useEffect(() => {
    let notifSub = null;
    let alertSub = null;

    const loadAndSubscribe = async () => {
      if (!user?.id) return;

      if (isMounted.current) setLoading(true);
      
      try {
        // Load initial data
        const [notifs, sysAlerts] = await Promise.all([
          notificationService.getNotifications(user.id, { limit: 20 }),
          alertService.getAlerts(user.id, { status: 'active' })
        ]);
        
        if (isMounted.current) {
          setNotifications(notifs || []);
          setAlerts(sysAlerts || []);
          setUnreadCount(notifs?.filter(n => n.status === 'pending').length || 0);
          setUnresolvedAlertCount(sysAlerts?.length || 0);
          setLoading(false);
        }

        // Realtime Subscriptions
        notifSub = supabase
          .channel('public:notifications')
          .on('postgres_changes', { 
            event: 'INSERT', 
            schema: 'public', 
            table: 'notifications',
            filter: `user_id=eq.${user.id}`
          }, (payload) => {
             if (isMounted.current) handleNewNotification(payload.new);
          })
          .subscribe();

        alertSub = supabase
          .channel('public:system_alerts')
          .on('postgres_changes', { 
            event: 'INSERT', 
            schema: 'public', 
            table: 'system_alerts',
            filter: `user_id=eq.${user.id}`
          }, (payload) => {
             if (isMounted.current) handleNewAlert(payload.new);
          })
          .subscribe();

      } catch (e) {
        console.error("Notification load error:", e);
        if (isMounted.current) setLoading(false);
      }
    };

    loadAndSubscribe();

    return () => {
      console.log('Unsubscribing from notifications...');
      if (notifSub) notifSub.unsubscribe();
      if (alertSub) alertSub.unsubscribe();
    };
  }, [user?.id]); // Only re-run if user ID changes, ignoring other user object mutations

  const handleNewNotification = (newNotif) => {
    setNotifications(prev => [newNotif, ...prev]);
    setUnreadCount(c => c + 1);
    toast({
       title: newNotif.title,
       description: newNotif.message,
    });
  };

  const handleNewAlert = (newAlert) => {
    setAlerts(prev => [newAlert, ...prev]);
    setUnresolvedAlertCount(c => c + 1);
    toast({
       title: `Alerta: ${newAlert.title}`,
       description: newAlert.message,
       variant: "destructive"
    });
  };

  const markAsRead = async (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, status: 'read' } : n));
    setUnreadCount(prev => Math.max(0, prev - 1));
    await notificationService.markAsRead(id);
  };

  const markAllRead = async () => {
    if (!user?.id) return;
    setNotifications(prev => prev.map(n => ({ ...n, status: 'read' })));
    setUnreadCount(0);
    await notificationService.markAllAsRead(user.id);
  };

  const resolveAlert = async (id) => {
    if (!user?.id) return;
    setAlerts(prev => prev.filter(a => a.id !== id));
    setUnresolvedAlertCount(prev => Math.max(0, prev - 1));
    await alertService.resolveAlert(id, user.id);
  };
  
  // Wrapper for manual refresh
  const refresh = async () => {
      if (!user?.id) return;
      setLoading(true);
      try {
        const [notifs, sysAlerts] = await Promise.all([
            notificationService.getNotifications(user.id, { limit: 20 }),
            alertService.getAlerts(user.id, { status: 'active' })
        ]);
        if (isMounted.current) {
            setNotifications(notifs || []);
            setAlerts(sysAlerts || []);
            setUnreadCount(notifs?.filter(n => n.status === 'pending').length || 0);
            setUnresolvedAlertCount(sysAlerts?.length || 0);
        }
      } catch (e) {
          console.error(e);
      } finally {
          if (isMounted.current) setLoading(false);
      }
  };

  return (
    <NotificationContext.Provider value={{
      notifications,
      alerts,
      unreadCount,
      unresolvedAlertCount,
      loading,
      markAsRead,
      markAllRead,
      resolveAlert,
      refresh
    }}>
      {children}
    </NotificationContext.Provider>
  );
};
