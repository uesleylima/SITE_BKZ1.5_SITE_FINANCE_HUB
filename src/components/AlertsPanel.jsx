import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, XCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { alertService } from '@/services/alertService';
import { useToast } from '@/components/ui/use-toast';
import { useNavigate } from 'react-router-dom';

const AlertIcon = ({ type }) => {
  switch (type) {
    case 'error': return <XCircle className="h-5 w-5 text-red-600" />;
    case 'warning': return <AlertTriangle className="h-5 w-5 text-amber-600" />;
    case 'success': return <CheckCircle2 className="h-5 w-5 text-green-600" />;
    default: return <Info className="h-5 w-5 text-blue-600" />;
  }
};

const AlertCard = ({ alert, onDismiss }) => {
  const navigate = useNavigate();
  
  const bgClass = {
    error: 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-900',
    warning: 'bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-900',
    success: 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-900',
    info: 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-900',
  }[alert.type] || 'bg-slate-50 border-slate-200';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`relative p-4 rounded-lg border flex items-start gap-3 mb-3 shadow-sm ${bgClass}`}
    >
      <div className="mt-0.5"><AlertIcon type={alert.type} /></div>
      <div className="flex-1">
        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">{alert.title}</h4>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{alert.message}</p>
        {alert.action_label && (
          <Button 
            variant="link" 
            className="px-0 h-auto mt-2 text-xs font-bold"
            onClick={() => navigate(alert.action_link)}
          >
            {alert.action_label} →
          </Button>
        )}
      </div>
      <Button variant="ghost" size="icon" className="h-6 w-6 -mr-1 -mt-1" onClick={() => onDismiss(alert.id)}>
        <X className="h-3 w-3" />
      </Button>
    </motion.div>
  );
};

const AlertsPanel = ({ userId }) => {
  const [alerts, setAlerts] = useState([]);
  const { toast } = useToast();

  useEffect(() => {
    if (userId) loadAlerts();
  }, [userId]);

  const loadAlerts = async () => {
    try {
      const data = await alertService.getActiveAlerts(userId);
      setAlerts(data);
    } catch (error) {
      console.error("Failed to load alerts", error);
    }
  };

  const handleDismiss = async (id) => {
    try {
      // Optimistic update
      setAlerts(prev => prev.filter(a => a.id !== id));
      await alertService.markAsRead(id);
    } catch (error) {
      toast({ title: "Erro", description: "Não foi possível arquivar o alerta." });
    }
  };

  if (alerts.length === 0) return null;

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2 px-1">
         <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Notificações Importantes</h3>
         <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded-full">{alerts.length}</span>
      </div>
      <AnimatePresence>
        {alerts.map(alert => (
          <AlertCard key={alert.id} alert={alert} onDismiss={handleDismiss} />
        ))}
      </AnimatePresence>
    </div>
  );
};

export default AlertsPanel;