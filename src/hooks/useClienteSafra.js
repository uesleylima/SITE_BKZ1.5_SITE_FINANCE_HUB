import { useState, useEffect, useCallback } from 'react';
import { clienteSafraService } from '@/services/clienteSafraService';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useToast } from '@/components/ui/use-toast';

export function useActivities() {
  const { user } = useAuth();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchActivities = useCallback(async () => {
    if (!user) return;
    try {
      const data = await clienteSafraService.getActivities(user.id);
      setActivities(data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  return { activities, loading, refresh: fetchActivities };
}

export function useAppointments() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);

  const schedule = async (data) => {
    setLoading(true);
    try {
      await clienteSafraService.createAppointment({ ...data, user_id: user.id });
      toast({ title: "Agendamento realizado!", className: "bg-green-600 text-white" });
      return true;
    } catch (error) {
      toast({ title: "Erro ao agendar", variant: "destructive" });
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { schedule, loading };
}

export function useRequests() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const send = async (type, message) => {
    setLoading(true);
    try {
      await clienteSafraService.sendRequest({
        user_id: user.id,
        request_type: type.label,
        message,
        status: 'sent'
      });
      toast({ title: "Solicitação enviada!", className: "bg-green-600 text-white" });
      return true;
    } catch (error) {
      toast({ title: "Erro ao enviar", variant: "destructive" });
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { send, loading };
}