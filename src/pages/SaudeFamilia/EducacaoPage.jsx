
import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BookOpen, GraduationCap, Plus, Edit2, Trash2, X, Calculator } from 'lucide-react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { saudeFamiliaService } from '@/services/saudeFamiliaService';
import { useToast } from '@/components/ui/use-toast';

export default function EducacaoPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [household, setHousehold] = useState(null);
  const [members, setMembers] = useState([]);
  const [goals, setGoals] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState({
     member_id: '', goal_type: 'Faculdade', objective: '', target_date: '', target_value: '', monthly_contribution: '', notes: ''
  });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
     loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;
    try {
       const hh = await saudeFamiliaService.getHousehold(user.id);
       setHousehold(hh);
       const [mems, gls] = await Promise.all([
          saudeFamiliaService.getHouseholdMembers(hh.id),
          saudeFamiliaService.getEducationGoals(hh.id)
       ]);
       setMembers(mems);
       setGoals(gls);
    } catch (e) {
       console.error(e);
    } finally {
       setLoading(false);
    }
  };

  const calculateContribution = (val, date) => {
      if (!val || !date) return 0;
      const target = new Date(date);
      const now = new Date();
      let months = (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth());
      if (months <= 0) months = 1; 
      return (val / months).toFixed(2);
  };

  const handleInputChange = (field, value) => {
      const newData = { ...formData, [field]: value };
      
      // Auto calc
      if (field === 'target_value' || field === 'target_date') {
          newData.monthly_contribution = calculateContribution(newData.target_value, newData.target_date);
      }
      
      setFormData(newData);
  };

  const openModal = (goal = null) => {
     if (goal) {
        setFormData({
           member_id: goal.member_id,
           goal_type: goal.goal_type,
           objective: goal.objective,
           target_date: goal.target_date,
           target_value: goal.target_value,
           monthly_contribution: goal.monthly_contribution,
           notes: goal.notes
        });
        setEditingId(goal.id);
     } else {
        setFormData({ member_id: '', goal_type: 'Faculdade', objective: '', target_date: '', target_value: '', monthly_contribution: '', notes: '' });
        setEditingId(null);
     }
     setIsModalOpen(true);
  };

  const handleSave = async () => {
     try {
        if (editingId) {
           await saudeFamiliaService.updateEducationGoal(editingId, formData);
           toast({ title: "Atualizado", description: "Meta atualizada." });
        } else {
           await saudeFamiliaService.addEducationGoal(household.id, formData);
           toast({ title: "Adicionado", description: "Nova meta cadastrada." });
        }
        setIsModalOpen(false);
        loadData();
     } catch (e) {
        toast({ variant: "destructive", title: "Erro", description: "Falha ao salvar." });
     }
  };

  const handleDelete = async (id) => {
     if (!confirm("Tem certeza que deseja remover esta meta?")) return;
     try {
        await saudeFamiliaService.deleteEducationGoal(id);
        toast({ title: "Removido", description: "Meta removida." });
        loadData();
     } catch (e) {
        toast({ variant: "destructive", title: "Erro", description: "Falha ao remover." });
     }
  };

  if (loading) return <DashboardLayout><div className="sf-text-primary">Carregando...</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="sf-bg-page min-h-screen p-6">
        <div className="max-w-6xl mx-auto space-y-10">
           <div className="flex justify-between items-end border-b border-slate-200 dark:border-slate-700 pb-6">
              <div>
                 <h1 className="text-3xl font-bold sf-text-primary mb-2">Educação</h1>
                 <p className="sf-text-secondary">Planeje o futuro educacional dos seus dependentes.</p>
              </div>
              <Button onClick={() => openModal()} className="sf-btn-primary">
                 <Plus className="mr-2 h-4 w-4" /> Criar Meta
              </Button>
           </div>

           {goals.length === 0 ? (
              <div className="text-center py-12 bg-slate-100 dark:bg-slate-800/30 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
                 <GraduationCap size={48} className="mx-auto text-slate-400 mb-4" />
                 <p className="sf-text-secondary">Você ainda não criou nenhuma meta de educação. Comece agora!</p>
              </div>
           ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {goals.map(goal => (
                    <div key={goal.id} className="sf-card rounded-xl p-6 relative group">
                       <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openModal(goal)} className="p-1.5 bg-slate-200 dark:bg-slate-700/50 hover:bg-slate-300 dark:hover:bg-slate-700 rounded sf-text-secondary hover:sf-text-primary"><Edit2 size={14} /></button>
                          <button onClick={() => handleDelete(goal.id)} className="p-1.5 bg-slate-200 dark:bg-slate-700/50 hover:bg-slate-300 dark:hover:bg-slate-700 rounded sf-text-secondary hover:text-red-500"><Trash2 size={14} /></button>
                       </div>
                       
                       <div className="mb-4">
                          <span className="text-xs font-bold uppercase tracking-wider text-blue-500 bg-blue-100 dark:bg-blue-500/10 px-2 py-1 rounded border border-blue-200 dark:border-blue-500/20">{goal.goal_type}</span>
                       </div>
                       
                       <h3 className="text-xl font-bold sf-text-primary mb-1">{goal.objective}</h3>
                       <p className="sf-text-secondary text-sm mb-6 flex items-center gap-1">
                          Para: <span className="sf-text-primary font-medium">{goal.household_members?.name || 'Dependente'}</span>
                       </p>

                       <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-700/50">
                          <div className="flex justify-between items-center">
                             <span className="text-sm sf-text-muted">Meta</span>
                             <span className="text-lg font-bold sf-text-primary">R$ {Number(goal.target_value).toLocaleString('pt-BR')}</span>
                          </div>
                          <div className="flex justify-between items-center">
                             <span className="text-sm sf-text-muted">Data Alvo</span>
                             <span className="text-sm font-medium sf-text-secondary">{new Date(goal.target_date).toLocaleDateString('pt-BR')}</span>
                          </div>
                          <div className="mt-4 bg-slate-100 dark:bg-slate-700/30 p-3 rounded-lg flex justify-between items-center">
                             <div className="flex items-center gap-2 sf-text-secondary text-xs">
                                <Calculator size={14} /> Aporte sugerido
                             </div>
                             <span className="text-green-600 dark:text-green-400 font-bold">R$ {Number(goal.monthly_contribution).toLocaleString('pt-BR')}/mês</span>
                          </div>
                       </div>
                    </div>
                 ))}
              </div>
           )}

           {/* Modal */}
           {isModalOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                 <div className="sf-modal-content rounded-2xl w-full max-w-lg p-6 animate-in zoom-in-95 duration-200 border">
                    <div className="flex justify-between items-center mb-6">
                       <h3 className="text-xl font-bold sf-text-primary">{editingId ? 'Editar Meta' : 'Nova Meta Educacional'}</h3>
                       <button onClick={() => setIsModalOpen(false)} className="sf-text-secondary hover:sf-text-primary"><X size={24} /></button>
                    </div>
                    
                    <div className="space-y-4">
                       <div>
                          <Label className="sf-text-secondary">Dependente</Label>
                          <Select value={formData.member_id} onValueChange={v => setFormData({...formData, member_id: v})}>
                             <SelectTrigger className="sf-select-trigger"><SelectValue placeholder="Selecione..." /></SelectTrigger>
                             <SelectContent className="sf-bg-card border-theme">
                                {members.map(m => <SelectItem key={m.id} value={m.id} className="sf-text-primary focus:bg-slate-100 dark:focus:bg-slate-800">{m.name}</SelectItem>)}
                             </SelectContent>
                          </Select>
                       </div>
                       <div className="grid grid-cols-2 gap-4">
                          <div>
                             <Label className="sf-text-secondary">Tipo de Meta</Label>
                             <Select value={formData.goal_type} onValueChange={v => setFormData({...formData, goal_type: v})}>
                                <SelectTrigger className="sf-select-trigger"><SelectValue /></SelectTrigger>
                                <SelectContent className="sf-bg-card border-theme">
                                   {['Faculdade', 'Escola', 'Intercâmbio', 'Curso', 'Outro'].map(r => <SelectItem key={r} value={r} className="sf-text-primary focus:bg-slate-100 dark:focus:bg-slate-800">{r}</SelectItem>)}
                                </SelectContent>
                             </Select>
                          </div>
                          <div>
                             <Label className="sf-text-secondary">Data Alvo</Label>
                             <Input type="date" value={formData.target_date} onChange={e => handleInputChange('target_date', e.target.value)} className="sf-input" />
                          </div>
                       </div>
                       <div>
                          <Label className="sf-text-secondary">Objetivo (Título)</Label>
                          <Input value={formData.objective} onChange={e => handleInputChange('objective', e.target.value)} className="sf-input" placeholder="Ex: Faculdade de Medicina" />
                       </div>
                       <div>
                          <Label className="sf-text-secondary">Valor Alvo Total (R$)</Label>
                          <Input type="number" value={formData.target_value} onChange={e => handleInputChange('target_value', e.target.value)} className="sf-input" placeholder="0.00" />
                       </div>
                       <div className="bg-slate-100 dark:bg-slate-800/50 p-3 rounded text-sm flex justify-between">
                           <span className="sf-text-muted">Aporte mensal calculado:</span>
                           <span className="text-green-600 dark:text-green-400 font-bold">R$ {Number(formData.monthly_contribution).toLocaleString('pt-BR')}</span>
                       </div>
                       <div>
                          <Label className="sf-text-secondary">Observações</Label>
                          <Textarea value={formData.notes} onChange={e => handleInputChange('notes', e.target.value)} className="sf-input" />
                       </div>
                       <div className="pt-4 flex justify-end gap-3">
                          <Button variant="ghost" onClick={() => setIsModalOpen(false)} className="sf-btn-outline border-none">Cancelar</Button>
                          <Button onClick={handleSave} className="sf-btn-primary">Salvar Meta</Button>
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
