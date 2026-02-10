import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bell, Trash2, Plus, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { createAlert, getUserAlerts, deleteAlert, ALERT_TYPES } from '@/utils/alertManager';
import { useToast } from '@/components/ui/use-toast';

const AlertsManager = ({ opportunity, open, onClose }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newAlertType, setNewAlertType] = useState('PRICE_TARGET');
  const [newAlertValue, setNewAlertValue] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (user && open) {
       loadAlerts();
    }
  }, [user, open]);

  const loadAlerts = async () => {
    setLoading(true);
    // If opportunity provided, we could filter by it, but let's show all user alerts or just opportunity ones depending on context
    // Here showing only current opportunity alerts for simplicity if opportunity is present
    const { data } = await getUserAlerts(user.id);
    if (data) {
       const filtered = opportunity ? data.filter(a => a.opportunity_id === opportunity.id) : data;
       setAlerts(filtered);
    }
    setLoading(false);
  };

  const handleCreateAlert = async () => {
    if (!opportunity) return;
    setIsCreating(true);
    
    const { success } = await createAlert(user.id, opportunity.id, newAlertType, newAlertValue);
    
    if (success) {
       toast({ title: "Alerta criado", description: "Você será notificado quando o gatilho for acionado." });
       setNewAlertValue('');
       loadAlerts();
    } else {
       toast({ variant: "destructive", title: "Erro", description: "Falha ao criar alerta." });
    }
    setIsCreating(false);
  };

  const handleDeleteAlert = async (id) => {
    const { success } = await deleteAlert(id);
    if (success) {
       setAlerts(alerts.filter(a => a.id !== id));
       toast({ title: "Alerta removido", description: "O alerta foi excluído com sucesso." });
    }
  };

  if (!opportunity && !open) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-[#1a1a2e] border-[#0f3460] text-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
             <Bell className="w-5 h-5 text-[#e94560]" /> Gerenciar Alertas
          </DialogTitle>
          <DialogDescription className="text-slate-400">
             Defina alertas para {opportunity?.ticker}.
          </DialogDescription>
        </DialogHeader>

        {/* Create New Alert */}
        <div className="bg-[#16213e] p-4 rounded-lg border border-[#0f3460] space-y-3">
           <h4 className="text-sm font-bold text-white">Novo Alerta</h4>
           <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                 <Label className="text-xs text-slate-400">Tipo</Label>
                 <Select value={newAlertType} onValueChange={setNewAlertType}>
                    <SelectTrigger className="bg-[#1a1a2e] border-[#0f3460] text-white h-8 text-xs">
                       <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1a1a2e] border-[#0f3460] text-white">
                       {Object.entries(ALERT_TYPES).map(([key, label]) => (
                          <SelectItem key={key} value={key}>{label}</SelectItem>
                       ))}
                    </SelectContent>
                 </Select>
              </div>
              <div className="space-y-1">
                 <Label className="text-xs text-slate-400">Valor Gatilho</Label>
                 <Input 
                   value={newAlertValue} 
                   onChange={e => setNewAlertValue(e.target.value)} 
                   placeholder="Ex: 25.00"
                   className="bg-[#1a1a2e] border-[#0f3460] text-white h-8 text-xs"
                 />
              </div>
           </div>
           <Button 
             onClick={handleCreateAlert} 
             disabled={isCreating || !newAlertValue}
             className="w-full bg-[#e94560] hover:bg-[#c0394d] h-8 text-xs"
           >
             {isCreating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3 mr-1" />}
             Criar Alerta
           </Button>
        </div>

        {/* Alert List */}
        <div className="mt-2">
           <h4 className="text-sm font-bold text-slate-300 mb-2">Alertas Ativos</h4>
           <ScrollArea className="h-[200px] w-full pr-4">
              {loading ? (
                 <div className="text-center py-4 text-slate-500"><Loader2 className="w-5 h-5 animate-spin mx-auto" /></div>
              ) : alerts.length === 0 ? (
                 <div className="text-center py-8 text-slate-500 text-sm">Nenhum alerta configurado.</div>
              ) : (
                 <div className="space-y-2">
                    {alerts.map(alert => (
                       <div key={alert.id} className="flex items-center justify-between p-3 bg-[#16213e] rounded border border-[#0f3460]">
                          <div>
                             <p className="text-sm font-bold text-white">{ALERT_TYPES[alert.alert_type]}</p>
                             <p className="text-xs text-slate-400">Gatilho: <span className="text-[#e94560]">{alert.trigger_value}</span></p>
                          </div>
                          <Button 
                             variant="ghost" 
                             size="icon" 
                             className="h-6 w-6 text-slate-500 hover:text-red-500"
                             onClick={() => handleDeleteAlert(alert.id)}
                          >
                             <Trash2 className="w-3 h-3" />
                          </Button>
                       </div>
                    ))}
                 </div>
              )}
           </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AlertsManager;