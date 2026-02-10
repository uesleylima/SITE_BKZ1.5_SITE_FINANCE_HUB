
import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Heart, Home, Car, Shield, Plus, Edit2, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { saudeFamiliaService } from '@/services/saudeFamiliaService';
import { useToast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';

const CATEGORIES = [
  { id: 'vida', title: 'Vida & Renda', icon: Heart, desc: 'Proteção financeira para você e sua família.' },
  { id: 'patrimonial', title: 'Patrimonial', icon: Home, desc: 'Segurança para sua casa e bens imóveis.' },
  { id: 'mobilidade', title: 'Mobilidade', icon: Car, desc: 'Seguro auto e outros veículos.' },
  { id: 'civil', title: 'Resp. Civil', icon: Shield, desc: 'Proteção contra danos a terceiros.' }
];

export default function SegurosPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [household, setHousehold] = useState(null);
  const [policies, setPolicies] = useState([]);
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form State
  const [formData, setFormData] = useState({
     type: '', insurer: '', coverage: '', monthly_premium: '', notes: ''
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
       const pols = await saudeFamiliaService.getInsurancePolicies(hh.id);
       setPolicies(pols);
    } catch (e) {
       console.error(e);
    } finally {
       setLoading(false);
    }
  };

  const handleSave = async (category) => {
     try {
        const dataToSave = { ...formData, type: category };
        
        if (editingId) {
           await saudeFamiliaService.updateInsurancePolicy(editingId, dataToSave);
           toast({ title: "Atualizado", description: "Apólice atualizada com sucesso." });
        } else {
           await saudeFamiliaService.addInsurancePolicy(household.id, dataToSave);
           toast({ title: "Adicionado", description: "Nova apólice cadastrada." });
        }
        
        setFormData({ type: '', insurer: '', coverage: '', monthly_premium: '', notes: '' });
        setEditingId(null);
        setExpandedCategory(null);
        loadData();
     } catch (e) {
        toast({ variant: "destructive", title: "Erro", description: "Falha ao salvar apólice." });
     }
  };

  const handleDelete = async (id) => {
     try {
        await saudeFamiliaService.deleteInsurancePolicy(id);
        toast({ title: "Removido", description: "Apólice removida." });
        loadData();
     } catch (e) {
        toast({ variant: "destructive", title: "Erro", description: "Falha ao remover." });
     }
  };

  const startEdit = (policy) => {
     setFormData({
        type: policy.type,
        insurer: policy.insurer,
        coverage: policy.coverage,
        monthly_premium: policy.monthly_premium,
        notes: policy.notes
     });
     setEditingId(policy.id);
     // Map specific types back to generic categories if needed, or expand logic
     const cat = CATEGORIES.find(c => c.title === policy.type || policy.type.includes(c.id))?.id || 'vida'; 
     setExpandedCategory(cat); 
  };

  const toggleCategory = (catId) => {
     if (expandedCategory === catId) {
        setExpandedCategory(null);
        setFormData({ type: '', insurer: '', coverage: '', monthly_premium: '', notes: '' });
        setEditingId(null);
     } else {
        setExpandedCategory(catId);
        setFormData(prev => ({ ...prev, type: CATEGORIES.find(c => c.id === catId).title }));
     }
  };

  if (loading) return <DashboardLayout><div className="text-white">Carregando...</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="sf-bg-page min-h-screen p-6">
        <div className="max-w-6xl mx-auto space-y-8">
           <div className="flex justify-between items-center">
              <div>
                 <h1 className="text-3xl font-bold sf-text-primary">Seguros</h1>
                 <p className="sf-text-secondary">Gerencie todas as suas apólices em um só lugar.</p>
              </div>
           </div>

           {/* Categories Grid */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {CATEGORIES.map(cat => (
                 <div key={cat.id} className="sf-card rounded-xl overflow-hidden transition-all duration-300">
                    <div 
                       className="p-6 flex items-start gap-4 cursor-pointer"
                       onClick={() => toggleCategory(cat.id)}
                    >
                       <div className="w-12 h-12 sf-icon-wrapper rounded-full flex items-center justify-center flex-shrink-0">
                          <cat.icon size={24} />
                       </div>
                       <div className="flex-1">
                          <h3 className="text-lg font-bold sf-text-primary mb-1">{cat.title}</h3>
                          <p className="sf-text-secondary text-sm">{cat.desc}</p>
                       </div>
                       {expandedCategory === cat.id ? <ChevronUp className="text-slate-500" /> : <ChevronDown className="text-slate-500" />}
                    </div>

                    {/* Expansion Form */}
                    {expandedCategory === cat.id && (
                       <div className="p-6 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 animate-in slide-in-from-top-2">
                          <div className="space-y-4">
                             <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                   <Label className="sf-text-secondary">Seguradora</Label>
                                   <Input 
                                      value={formData.insurer} 
                                      onChange={e => setFormData({...formData, insurer: e.target.value})} 
                                      className="sf-input" 
                                      placeholder="Ex: Porto Seguro"
                                   />
                                </div>
                                <div className="space-y-2">
                                   <Label className="sf-text-secondary">Cobertura (R$)</Label>
                                   <Input 
                                      type="number"
                                      value={formData.coverage} 
                                      onChange={e => setFormData({...formData, coverage: e.target.value})} 
                                      className="sf-input" 
                                      placeholder="100000"
                                   />
                                </div>
                             </div>
                             <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                   <Label className="sf-text-secondary">Prêmio Mensal (R$)</Label>
                                   <Input 
                                      type="number"
                                      value={formData.monthly_premium} 
                                      onChange={e => setFormData({...formData, monthly_premium: e.target.value})} 
                                      className="sf-input" 
                                      placeholder="250.00"
                                   />
                                </div>
                             </div>
                             <div className="space-y-2">
                                <Label className="sf-text-secondary">Observações</Label>
                                <Textarea 
                                   value={formData.notes} 
                                   onChange={e => setFormData({...formData, notes: e.target.value})} 
                                   className="sf-input" 
                                />
                             </div>
                             <Button onClick={() => handleSave(cat.title)} className="w-full sf-btn-primary">
                                {editingId ? 'Atualizar Apólice' : 'Salvar Apólice'}
                             </Button>
                          </div>
                       </div>
                    )}
                 </div>
              ))}
           </div>

           {/* Registered Policies List */}
           <div className="space-y-4">
              <h2 className="text-xl font-bold sf-text-primary">Apólices Cadastradas</h2>
              {policies.length === 0 ? (
                 <div className="text-center py-10 bg-slate-100 dark:bg-slate-800/30 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
                    <Shield size={48} className="mx-auto text-slate-400 mb-4" />
                    <p className="sf-text-secondary">Você ainda não cadastrou nenhum seguro. Comece agora!</p>
                 </div>
              ) : (
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {policies.map(policy => (
                       <div key={policy.id} className="sf-card rounded-xl p-5 flex flex-col justify-between">
                          <div>
                             <div className="flex justify-between items-start mb-2">
                                <span className="bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 text-xs px-2 py-1 rounded font-semibold border border-blue-200 dark:border-blue-500/20">{policy.type}</span>
                                <div className="flex gap-2">
                                   <button onClick={() => startEdit(policy)} className="sf-text-secondary hover:sf-text-primary"><Edit2 size={16} /></button>
                                   <button onClick={() => handleDelete(policy.id)} className="sf-text-secondary hover:text-red-500"><Trash2 size={16} /></button>
                                </div>
                             </div>
                             <h3 className="text-lg font-bold sf-text-primary">{policy.insurer}</h3>
                             <p className="sf-text-secondary text-sm mt-1 mb-4">{policy.notes || 'Sem observações'}</p>
                             
                             <div className="grid grid-cols-2 gap-4 border-t border-slate-200 dark:border-slate-700 pt-4">
                                <div>
                                   <p className="text-xs sf-text-muted">Cobertura</p>
                                   <p className="font-semibold sf-text-primary">R$ {Number(policy.coverage).toLocaleString('pt-BR')}</p>
                                </div>
                                <div>
                                   <p className="text-xs sf-text-muted">Prêmio Mensal</p>
                                   <p className="font-semibold sf-text-primary">R$ {Number(policy.monthly_premium).toLocaleString('pt-BR')}</p>
                                </div>
                             </div>
                          </div>
                       </div>
                    ))}
                 </div>
              )}
           </div>

        </div>
      </div>
    </DashboardLayout>
  );
}
