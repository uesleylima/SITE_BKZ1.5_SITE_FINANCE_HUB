
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { 
  Loader2, Calculator, Sparkles, Check, Pencil,
  Target, Trophy, Car, Home, Plane, Rocket, Gem, Heart, Briefcase, GraduationCap, Brain, Lightbulb
} from 'lucide-react';
import { metasUtils } from '@/utils/metasUtils';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { metasService } from '@/services/metasService';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

const ICON_OPTIONS = [
  { id: 'Target', icon: Target, label: 'Alvo' },
  { id: 'Trophy', icon: Trophy, label: 'Troféu' },
  { id: 'Car', icon: Car, label: 'Carro' },
  { id: 'Home', icon: Home, label: 'Casa' },
  { id: 'Plane', icon: Plane, label: 'Viagem' },
  { id: 'Rocket', icon: Rocket, label: 'Foguete' },
  { id: 'Gem', icon: Gem, label: 'Luxo' },
  { id: 'Heart', icon: Heart, label: 'Saúde/Família' },
  { id: 'Briefcase', icon: Briefcase, label: 'Trabalho' },
  { id: 'GraduationCap', icon: GraduationCap, label: 'Estudo' },
  { id: 'Brain', icon: Brain, label: 'Conhecimento' },
  { id: 'Lightbulb', icon: Lightbulb, label: 'Ideia' }
];

export default function NovaMetaModal({ open, onOpenChange, onSuccess, metaToEdit = null, initialData = null }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    titulo: '',
    valor_meta: '',
    prazo_meses: '12',
    categoria: 'Curto Prazo',
    icone: 'Target',
    descricao: ''
  });

  useEffect(() => {
    // Priority: metaToEdit (Edit Mode) > initialData (Create Mode with Prefill) > Default
    const data = metaToEdit || initialData || {};
    
    setFormData({
      titulo: data.titulo || '',
      valor_meta: data.valor_meta || '',
      prazo_meses: String(data.prazo_meses || '12'),
      categoria: data.categoria || 'Curto Prazo',
      icone: data.icone || 'Target',
      descricao: data.descricao || ''
    });
    
    setSuccess(false);
  }, [metaToEdit, initialData, open]);

  // Calculate monthly needed
  const valorNum = parseFloat(formData.valor_meta) || 0;
  const mesesNum = parseInt(formData.prazo_meses) || 12;
  const aporteMensal = valorNum / mesesNum;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.titulo || !formData.valor_meta) {
      toast({ title: "Preencha os campos obrigatórios", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      if (metaToEdit) {
        await metasService.updateMeta(metaToEdit.id, formData);
        toast({ title: "Meta atualizada!" });
      } else {
        await metasService.createMeta(user.id, formData);
        toast({ title: "Meta criada com sucesso!" });
      }
      
      setSuccess(true);
      setTimeout(() => {
        onSuccess();
        onOpenChange(false);
      }, 1500);

    } catch (error) {
      console.error(error);
      toast({ title: "Erro ao salvar meta", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] bg-slate-950/95 border-slate-800 text-slate-200 backdrop-blur-xl shadow-2xl p-0 overflow-hidden">
        <AnimatePresence mode="wait">
          {success ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-16"
            >
              <div className="w-24 h-24 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(16,185,129,0.5)] animate-bounce">
                 <Check className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-3xl font-bold text-white mb-2 tracking-tight">Sucesso!</h3>
              <p className="text-slate-400">Sua meta foi salva corretamente.</p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col h-full"
            >
              <DialogHeader className="p-6 pb-2 border-b border-slate-800/50">
                <DialogTitle className="text-2xl font-bold text-white flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-xl border border-emerald-500/30">
                     {metaToEdit ? <Pencil className="w-5 h-5 text-emerald-400" /> : <Sparkles className="w-5 h-5 text-emerald-400" />}
                  </div>
                  {metaToEdit ? 'Editar Meta' : 'Criar Nova Meta'}
                </DialogTitle>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* Icon Selector Grid */}
                <div className="space-y-3">
                   <Label className="text-xs font-bold uppercase tracking-wider text-slate-500 pl-1">Ícone da Meta</Label>
                   <div className="grid grid-cols-6 gap-2">
                      {ICON_OPTIONS.map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setFormData({...formData, icone: option.id})}
                          className={cn(
                            "aspect-square rounded-xl text-2xl flex items-center justify-center transition-all duration-200 border hover:scale-105 hover:shadow-lg relative overflow-hidden group",
                            formData.icone === option.id 
                              ? "bg-emerald-500/20 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.2)]" 
                              : "bg-slate-900 border-slate-800 hover:border-slate-600 hover:bg-slate-800"
                          )}
                          title={option.label}
                        >
                          <span className="relative z-10">
                            <option.icon className={cn(
                              "w-6 h-6",
                              formData.icone === option.id ? "text-emerald-400" : "text-slate-400 group-hover:text-slate-200"
                            )} />
                          </span>
                          {formData.icone === option.id && (
                             <motion.div layoutId="active-icon" className="absolute inset-0 bg-emerald-500/10 z-0" />
                          )}
                        </button>
                      ))}
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2 col-span-2">
                    <Label className="text-xs font-bold uppercase tracking-wider text-slate-500 pl-1">Nome do Objetivo</Label>
                    <Input 
                      value={formData.titulo}
                      onChange={e => setFormData({...formData, titulo: e.target.value})}
                      placeholder="Ex: Viagem dos Sonhos, Casa Própria..."
                      className="bg-slate-900/50 border-slate-800 focus:border-emerald-500/50 focus:ring-emerald-500/20 h-12 text-lg font-medium text-white placeholder:text-slate-600"
                    />
                  </div>

                  <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-wider text-slate-500 pl-1">Valor Alvo (R$)</Label>
                      <Input 
                        type="number"
                        value={formData.valor_meta}
                        onChange={e => setFormData({...formData, valor_meta: e.target.value})}
                        placeholder="0.00"
                        className="bg-slate-900/50 border-slate-800 focus:border-emerald-500/50 focus:ring-emerald-500/20 h-12 text-white font-mono"
                      />
                  </div>
                    
                  <div className="space-y-2">
                       <Label className="text-xs font-bold uppercase tracking-wider text-slate-500 pl-1">Prazo Estimado</Label>
                       <Select 
                          value={formData.prazo_meses} 
                          onValueChange={val => setFormData({...formData, prazo_meses: val, categoria: metasUtils.determineCategoria(Number(val))})}
                       >
                         <SelectTrigger className="bg-slate-900/50 border-slate-800 h-12 text-white">
                           <SelectValue placeholder="Selecione o prazo" />
                         </SelectTrigger>
                         <SelectContent className="bg-slate-900 border-slate-800 text-slate-200">
                           <SelectItem value="6">Curto Prazo (6 Meses)</SelectItem>
                           <SelectItem value="12">Curto Prazo (1 Ano)</SelectItem>
                           <SelectItem value="24">Médio Prazo (2 Anos)</SelectItem>
                           <SelectItem value="60">Médio Prazo (5 Anos)</SelectItem>
                           <SelectItem value="120">Longo Prazo (10 Anos)</SelectItem>
                           <SelectItem value="240">Longo Prazo (20 Anos)</SelectItem>
                         </SelectContent>
                       </Select>
                  </div>

                  <div className="space-y-2 col-span-2">
                    <Label className="text-xs font-bold uppercase tracking-wider text-slate-500 pl-1">Descrição (Opcional)</Label>
                    <Textarea 
                      value={formData.descricao}
                      onChange={e => setFormData({...formData, descricao: e.target.value})}
                      placeholder="Detalhes adicionais sobre sua meta..."
                      className="bg-slate-900/50 border-slate-800 focus:border-emerald-500/50 focus:ring-emerald-500/20 min-h-[80px] text-slate-300 resize-none"
                    />
                  </div>
                </div>

                {/* Preview Calculation Card */}
                <div className="bg-gradient-to-r from-slate-900 to-slate-800/80 p-5 rounded-xl border border-slate-700/50 flex items-center gap-5 shadow-inner relative overflow-hidden group">
                   <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover:bg-emerald-500/10 transition-colors duration-500"></div>
                   
                   <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20 shadow-lg shadow-emerald-900/20">
                     <Calculator className="w-6 h-6 text-emerald-400" />
                   </div>
                   <div className="relative z-10">
                     <p className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-1">Aporte Mensal Sugerido</p>
                     <p className="text-2xl font-bold text-white tracking-tight">
                       {metasUtils.formatCurrency(aporteMensal)}
                       <span className="text-sm font-normal text-slate-500 ml-1.5 opacity-80">/mês</span>
                     </p>
                   </div>
                </div>

              </form>

              <div className="p-6 pt-2 border-t border-slate-800/50 bg-slate-950/50 backdrop-blur flex justify-end gap-3 sticky bottom-0">
                  <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="hover:bg-slate-800 text-slate-400 h-11 px-6">
                    Cancelar
                  </Button>
                  <Button 
                    onClick={handleSubmit} 
                    disabled={loading}
                    className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white h-11 px-8 shadow-lg shadow-emerald-900/30 transition-all hover:scale-[1.02]"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    {metaToEdit ? 'Salvar Alterações' : 'Criar Meta'}
                  </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
