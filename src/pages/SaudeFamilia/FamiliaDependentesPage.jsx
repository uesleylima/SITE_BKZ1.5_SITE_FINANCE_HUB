
import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, Users, Plus, Edit2, Trash2, X } from 'lucide-react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { saudeFamiliaService } from '@/services/saudeFamiliaService';
import { useToast } from '@/components/ui/use-toast';

export default function FamiliaDependentesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [household, setHousehold] = useState(null);
  const [members, setMembers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [formData, setFormData] = useState({
     name: '', relationship: 'Filho(a)', date_of_birth: '', monthly_cost: '', notes: ''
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
       const mems = await saudeFamiliaService.getHouseholdMembers(hh.id);
       setMembers(mems);
    } catch (e) {
       console.error(e);
    } finally {
       setLoading(false);
    }
  };

  const openModal = (member = null) => {
     if (member) {
        setFormData({
           name: member.name,
           relationship: member.relationship,
           date_of_birth: member.date_of_birth,
           monthly_cost: member.monthly_cost,
           notes: member.notes
        });
        setEditingId(member.id);
     } else {
        setFormData({ name: '', relationship: 'Filho(a)', date_of_birth: '', monthly_cost: '', notes: '' });
        setEditingId(null);
     }
     setIsModalOpen(true);
  };

  const handleSave = async () => {
     try {
        if (editingId) {
           await saudeFamiliaService.updateHouseholdMember(editingId, formData);
           toast({ title: "Atualizado", description: "Dependente atualizado." });
        } else {
           await saudeFamiliaService.addHouseholdMember(household.id, formData);
           toast({ title: "Adicionado", description: "Novo dependente cadastrado." });
        }
        setIsModalOpen(false);
        loadData();
     } catch (e) {
        toast({ variant: "destructive", title: "Erro", description: "Falha ao salvar." });
     }
  };

  const handleDelete = async (id) => {
     if (!confirm("Tem certeza que deseja remover este dependente?")) return;
     try {
        await saudeFamiliaService.deleteHouseholdMember(id);
        toast({ title: "Removido", description: "Dependente removido." });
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
                 <h1 className="text-3xl font-bold sf-text-primary mb-2">Família & Dependentes</h1>
                 <p className="sf-text-secondary">Organize as informações vitais da sua família.</p>
              </div>
              <Button onClick={() => openModal()} className="sf-btn-primary">
                 <Plus className="mr-2 h-4 w-4" /> Adicionar Dependente
              </Button>
           </div>

           {/* Titular Section */}
           <div className="sf-card rounded-2xl p-6">
              <h2 className="text-lg font-bold sf-text-primary mb-4 flex items-center gap-2">
                 <User className="text-blue-500" size={20} /> Titular
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                 <div>
                    <label className="text-xs sf-text-muted uppercase">Nome Completo</label>
                    <p className="sf-text-primary font-medium">{user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'N/A'}</p>
                 </div>
                 <div>
                    <label className="text-xs sf-text-muted uppercase">Email</label>
                    <p className="sf-text-primary font-medium">{user?.email}</p>
                 </div>
                 <div>
                    <label className="text-xs sf-text-muted uppercase">Telefone</label>
                    <p className="sf-text-primary font-medium">{user?.phone || '-'}</p>
                 </div>
                 <div>
                     <label className="text-xs sf-text-muted uppercase">Status</label>
                     <p className="text-green-600 dark:text-green-400 font-medium text-sm bg-green-100 dark:bg-green-500/10 inline-block px-2 py-0.5 rounded border border-green-200 dark:border-green-500/20">Ativo</p>
                 </div>
              </div>
           </div>

           {/* Dependentes List */}
           <div className="space-y-4">
               <h2 className="text-lg font-bold sf-text-primary mb-4 flex items-center gap-2">
                 <Users className="text-blue-500" size={20} /> Dependentes
              </h2>

              {members.length === 0 ? (
                 <div className="text-center py-12 bg-slate-100 dark:bg-slate-800/30 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
                    <Users size={48} className="mx-auto text-slate-400 mb-4" />
                    <p className="sf-text-secondary">Você ainda não cadastrou nenhum dependente. Adicione agora!</p>
                 </div>
              ) : (
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {members.map(member => (
                       <div key={member.id} className="sf-card rounded-xl p-5 group">
                          <div className="flex justify-between items-start mb-3">
                             <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center sf-text-secondary font-bold border border-slate-200 dark:border-slate-600">
                                {member.name.substring(0,2).toUpperCase()}
                             </div>
                             <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => openModal(member)} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded sf-text-secondary hover:sf-text-primary"><Edit2 size={14} /></button>
                                <button onClick={() => handleDelete(member.id)} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded sf-text-secondary hover:text-red-500"><Trash2 size={14} /></button>
                             </div>
                          </div>
                          <h3 className="sf-text-primary font-bold truncate">{member.name}</h3>
                          <p className="text-blue-500 text-sm mb-4">{member.relationship}</p>
                          
                          <div className="space-y-2 pt-4 border-t border-slate-200 dark:border-slate-700/50">
                             <div className="flex justify-between text-sm">
                                <span className="sf-text-secondary">Custo Mensal</span>
                                <span className="sf-text-primary font-medium">R$ {Number(member.monthly_cost).toLocaleString('pt-BR')}</span>
                             </div>
                             <div className="flex justify-between text-sm">
                                <span className="sf-text-secondary">Nascimento</span>
                                <span className="sf-text-primary font-medium">{new Date(member.date_of_birth).toLocaleDateString('pt-BR')}</span>
                             </div>
                          </div>
                       </div>
                    ))}
                 </div>
              )}
           </div>

           {/* Modal */}
           {isModalOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                 <div className="sf-modal-content rounded-2xl w-full max-w-lg p-6 animate-in zoom-in-95 duration-200 border">
                    <div className="flex justify-between items-center mb-6">
                       <h3 className="text-xl font-bold sf-text-primary">{editingId ? 'Editar Dependente' : 'Novo Dependente'}</h3>
                       <button onClick={() => setIsModalOpen(false)} className="sf-text-secondary hover:sf-text-primary"><X size={24} /></button>
                    </div>
                    
                    <div className="space-y-4">
                       <div>
                          <Label className="sf-text-secondary">Nome Completo</Label>
                          <Input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="sf-input" />
                       </div>
                       <div className="grid grid-cols-2 gap-4">
                          <div>
                             <Label className="sf-text-secondary">Parentesco</Label>
                             <Select value={formData.relationship} onValueChange={v => setFormData({...formData, relationship: v})}>
                                <SelectTrigger className="sf-select-trigger"><SelectValue /></SelectTrigger>
                                <SelectContent className="sf-bg-card border-theme">
                                   {['Filho(a)', 'Cônjuge', 'Pai', 'Mãe', 'Avô(ó)', 'Outro'].map(r => <SelectItem key={r} value={r} className="sf-text-primary focus:bg-slate-100 dark:focus:bg-slate-800">{r}</SelectItem>)}
                                </SelectContent>
                             </Select>
                          </div>
                          <div>
                             <Label className="sf-text-secondary">Data de Nascimento</Label>
                             <Input type="date" value={formData.date_of_birth} onChange={e => setFormData({...formData, date_of_birth: e.target.value})} className="sf-input" />
                          </div>
                       </div>
                       <div>
                          <Label className="sf-text-secondary">Custo Mensal (R$)</Label>
                          <Input type="number" value={formData.monthly_cost} onChange={e => setFormData({...formData, monthly_cost: e.target.value})} className="sf-input" placeholder="0.00" />
                       </div>
                       <div>
                          <Label className="sf-text-secondary">Observações</Label>
                          <Textarea value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="sf-input" />
                       </div>
                       <div className="pt-4 flex justify-end gap-3">
                          <Button variant="ghost" onClick={() => setIsModalOpen(false)} className="sf-btn-outline border-none">Cancelar</Button>
                          <Button onClick={handleSave} className="sf-btn-primary">Salvar</Button>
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
