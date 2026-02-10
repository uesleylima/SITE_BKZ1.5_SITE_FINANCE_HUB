
import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar as CalIcon, Stethoscope, Syringe, ClipboardList, Clock, Plus, Trash2, X, Heart, Users } from 'lucide-react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { saudeFamiliaService } from '@/services/saudeFamiliaService';
import { useToast } from '@/components/ui/use-toast';

const EVENT_TYPES = {
  checkup: { label: 'Check-up', icon: ClipboardList, color: 'text-blue-500 bg-blue-100 dark:bg-blue-500/10' },
  exame: { label: 'Exame', icon: ClipboardList, color: 'text-purple-500 bg-purple-100 dark:bg-purple-500/10' },
  consulta: { label: 'Consulta', icon: Stethoscope, color: 'text-green-500 bg-green-100 dark:bg-green-500/10' },
  vacina: { label: 'Vacina', icon: Syringe, color: 'text-red-500 bg-red-100 dark:bg-red-500/10' },
  dentista: { label: 'Dentista', icon: Stethoscope, color: 'text-cyan-500 bg-cyan-100 dark:bg-cyan-500/10' },
  terapia: { label: 'Terapia', icon: Heart, color: 'text-pink-500 bg-pink-100 dark:bg-pink-500/10' },
  outro: { label: 'Outro', icon: Clock, color: 'sf-text-secondary bg-slate-100 dark:bg-slate-500/10' }
};

export default function CalendarioSaudePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [household, setHousehold] = useState(null);
  const [members, setMembers] = useState([]);
  const [events, setEvents] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState({
     member_id: '', event_type: 'consulta', title: '', event_date: '', estimated_cost: '', notes: ''
  });

  useEffect(() => {
     loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;
    try {
       const hh = await saudeFamiliaService.getHousehold(user.id);
       setHousehold(hh);
       const [mems, evs] = await Promise.all([
          saudeFamiliaService.getHouseholdMembers(hh.id),
          saudeFamiliaService.getHealthCalendarEvents(hh.id)
       ]);
       setMembers(mems);
       setEvents(evs);
    } catch (e) {
       console.error(e);
    } finally {
       setLoading(false);
    }
  };

  const handleSave = async () => {
     try {
        await saudeFamiliaService.addHealthCalendarEvent(household.id, formData);
        toast({ title: "Agendado", description: "Evento adicionado ao calendário." });
        setIsModalOpen(false);
        setFormData({ member_id: '', event_type: 'consulta', title: '', event_date: '', estimated_cost: '', notes: '' });
        loadData();
     } catch (e) {
        toast({ variant: "destructive", title: "Erro", description: "Falha ao agendar." });
     }
  };

  const handleDelete = async (id) => {
     if (!confirm("Remover evento?")) return;
     try {
        await saudeFamiliaService.deleteHealthCalendarEvent(id);
        toast({ title: "Removido", description: "Evento removido." });
        loadData();
     } catch (e) {
        toast({ variant: "destructive", title: "Erro", description: "Falha ao remover." });
     }
  };

  if (loading) return <DashboardLayout><div className="sf-text-primary">Carregando...</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="sf-bg-page min-h-screen p-6">
        <div className="max-w-5xl mx-auto space-y-10">
           <div className="flex justify-between items-end border-b border-slate-200 dark:border-slate-700 pb-6">
              <div>
                 <h1 className="text-3xl font-bold sf-text-primary mb-2">Calendário de Saúde</h1>
                 <p className="sf-text-secondary">Não perca datas importantes para a saúde da família.</p>
              </div>
              <Button onClick={() => setIsModalOpen(true)} className="sf-btn-primary">
                 <Plus className="mr-2 h-4 w-4" /> Adicionar Evento
              </Button>
           </div>

           {events.length === 0 ? (
              <div className="text-center py-12 bg-slate-100 dark:bg-slate-800/30 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
                 <CalIcon size={48} className="mx-auto text-slate-400 mb-4" />
                 <p className="sf-text-secondary">Você ainda não agendou nenhum evento. Adicione agora!</p>
              </div>
           ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {events.map(event => {
                    const typeConfig = EVENT_TYPES[event.event_type] || EVENT_TYPES.outro;
                    const Icon = typeConfig.icon;
                    return (
                      <div key={event.id} className="sf-card rounded-xl p-5 relative group">
                          <button onClick={() => handleDelete(event.id)} className="absolute top-4 right-4 sf-text-secondary hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Trash2 size={16} />
                          </button>
                          
                          <div className="flex items-center gap-3 mb-4">
                             <div className={`w-10 h-10 rounded-full flex items-center justify-center ${typeConfig.color}`}>
                                <Icon size={18} />
                             </div>
                             <div>
                                <h3 className="font-bold sf-text-primary">{event.title}</h3>
                                <p className="text-xs sf-text-secondary">{typeConfig.label}</p>
                             </div>
                          </div>
                          
                          <div className="space-y-2 mt-2">
                             <div className="flex items-center gap-2 text-sm sf-text-secondary">
                                <CalIcon size={14} className="text-blue-500" />
                                {new Date(event.event_date).toLocaleDateString('pt-BR')}
                             </div>
                             {event.household_members && (
                                <div className="flex items-center gap-2 text-sm sf-text-secondary">
                                   <Users size={14} className="text-blue-500" />
                                   {event.household_members.name}
                                </div>
                             )}
                             {event.estimated_cost > 0 && (
                                 <div className="text-sm font-semibold sf-text-primary mt-2">
                                    Custo: R$ {Number(event.estimated_cost).toLocaleString('pt-BR')}
                                 </div>
                             )}
                          </div>
                      </div>
                    );
                 })}
              </div>
           )}

           {/* Modal */}
           {isModalOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                 <div className="sf-modal-content rounded-2xl w-full max-w-lg p-6 animate-in zoom-in-95 duration-200 border">
                    <div className="flex justify-between items-center mb-6">
                       <h3 className="text-xl font-bold sf-text-primary">Novo Evento</h3>
                       <button onClick={() => setIsModalOpen(false)} className="sf-text-secondary hover:sf-text-primary"><X size={24} /></button>
                    </div>
                    
                    <div className="space-y-4">
                       <div>
                          <Label className="sf-text-secondary">Título</Label>
                          <Input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="sf-input" />
                       </div>
                       <div className="grid grid-cols-2 gap-4">
                          <div>
                             <Label className="sf-text-secondary">Tipo</Label>
                             <Select value={formData.event_type} onValueChange={v => setFormData({...formData, event_type: v})}>
                                <SelectTrigger className="sf-select-trigger"><SelectValue /></SelectTrigger>
                                <SelectContent className="sf-bg-card border-theme">
                                   {Object.keys(EVENT_TYPES).map(k => <SelectItem key={k} value={k} className="sf-text-primary focus:bg-slate-100 dark:focus:bg-slate-800">{EVENT_TYPES[k].label}</SelectItem>)}
                                </SelectContent>
                             </Select>
                          </div>
                          <div>
                             <Label className="sf-text-secondary">Data</Label>
                             <Input type="date" value={formData.event_date} onChange={e => setFormData({...formData, event_date: e.target.value})} className="sf-input" />
                          </div>
                       </div>
                       <div>
                          <Label className="sf-text-secondary">Dependente (Opcional)</Label>
                          <Select value={formData.member_id} onValueChange={v => setFormData({...formData, member_id: v})}>
                             <SelectTrigger className="sf-select-trigger"><SelectValue placeholder="Selecione..." /></SelectTrigger>
                             <SelectContent className="sf-bg-card border-theme">
                                {members.map(m => <SelectItem key={m.id} value={m.id} className="sf-text-primary focus:bg-slate-100 dark:focus:bg-slate-800">{m.name}</SelectItem>)}
                             </SelectContent>
                          </Select>
                       </div>
                       <div>
                          <Label className="sf-text-secondary">Custo Previsto (R$)</Label>
                          <Input type="number" value={formData.estimated_cost} onChange={e => setFormData({...formData, estimated_cost: e.target.value})} className="sf-input" placeholder="0.00" />
                       </div>
                       <div>
                          <Label className="sf-text-secondary">Observações</Label>
                          <Textarea value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="sf-input" />
                       </div>
                       <div className="pt-4 flex justify-end gap-3">
                          <Button variant="ghost" onClick={() => setIsModalOpen(false)} className="sf-btn-outline border-none">Cancelar</Button>
                          <Button onClick={handleSave} className="sf-btn-primary">Agendar</Button>
                       </div>
                    </div>
                 </div>
              </div>
           )}
        </div>
      </div>
    </DashboardLayout>
  );
}
