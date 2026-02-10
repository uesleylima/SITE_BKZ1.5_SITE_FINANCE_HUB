import { useEffect } from 'react';
import { activityService } from '@/services/activityService';
import { useToast } from '@/components/ui/use-toast';

export const useActivityUpdates = (onNewActivity) => {
  const { toast } = useToast();

  useEffect(() => {
    const subscription = activityService.subscribeToActivities((newActivity) => {
      // Notify parent component
      if (onNewActivity) {
        onNewActivity(newActivity);
      }

      // Show toast for important events (e.g. errors or sync)
      if (newActivity.type === 'erro' || newActivity.status === 'erro') {
        toast({
          title: "Erro Registrado",
          description: newActivity.description,
          variant: "destructive"
        });
      } else if (newActivity.type === 'sincronizacao' && newActivity.status === 'sucesso') {
        toast({
          title: "Sincronização Concluída",
          description: newActivity.description,
          variant: "default"
        });
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [onNewActivity, toast]);
};