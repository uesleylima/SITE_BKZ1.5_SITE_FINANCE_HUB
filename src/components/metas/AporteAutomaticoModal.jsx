
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, RefreshCw, Calculator, Loader2, CheckCircle, TrendingUp, Target } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { metasService } from '@/services/metasService';
import { formatBRL } from '@/utils/currency';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export default function AporteAutomaticoModal({ open, onOpenChange, meta }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    valor: '',
    frequencia: 'mensal',
    data_inicio: new Date().toISOString().split('T')[0],
    conta_origem: 'Principal'
  });

  if (!meta) return null;

  const valorRestante = Math.max(0, meta.valor_meta - meta.valor_atual);
  const valorAporte = parseFloat(formData.valor) || 0;
  const novoAcumulado = meta.valor_atual + valorAporte;
  const progressoAtual = (meta.valor_atual / meta.valor_meta) * 100;
  const progressoNovo = (novoAcumulado / meta.valor_meta) * 100;
  
  // Calculate estimated time
  let estimatedMonths = 0;
  if (valorAporte > 0) {
    const multiplier = formData.frequencia === 'semanal' ? 4 : formData.frequencia === 'quinzenal' ? 2 : 1;
    const mensal = valorAporte * multiplier;
    estimatedMonths = Math.ceil(valorRestante / mensal);
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!valorAporte) return;

    setLoading(true);
    try {
      await metasService.createAutomaticContribution(user.id, {
        goal_id: meta.id,
        amount: valorAporte,
        frequency: formData.frequencia,
        day_of_month: new Date(formData.data_inicio).getDate(),
        source_account: formData.conta_origem
      });
      
      setSuccess(true);
      setTimeout(() => {
        onOpenChange(false);
        setSuccess(false);
        setFormData({ ...formData, valor: '' });
      }, 2000);

    } catch (err) {
      console.error(err);
      toast({ title: "Erro ao configurar aporte", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] bg-gradient-to-br from-slate-900 to-slate-950 border-slate-800 text-slate-200 shadow-2xl">
        <AnimatePresence mode="wait">
          {success ? (
             <motion.div 
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               className="flex flex-col items-center justify-center py-10 space-y-4"
             >
               <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 border border-emerald-500/30 shadow-[0_0_30px_rgba(16,185,129,0.2)] animate-pulse">
                 <CheckCircle className="w-10 h-10" />
               </div>
               <h3 className="text-2xl font-bold text-white tracking-tight">Aporte Configurado!</h3>
               <p className="text-slate-400 text-center text-sm max-w-xs">
                 Seu plano de investimento automático para <span className="text-emerald-400 font-medium">"{meta.titulo}"</span> está ativo.
               </p>
             </motion.div>
          ) : (
            <>
              <DialogHeader className="pb-4 border-b border-slate-800/50">
                <DialogTitle className="flex items-center gap-2 text-xl font-bold text-white">
                  <div className="p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                    <RefreshCw className="w-5 h-5 text-emerald-500" />
                  </div>
                  Novo Aporte Automático
                </DialogTitle>
                <DialogDescription className="text-slate-400">
                  Configure contribuições recorrentes para atingir sua meta.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="space-y-6 pt-4">
                {/* Meta Overview */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-800/30 p-3 rounded-lg border border-slate-700/50">
                     <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Meta Total</p>
                     <p className="text-sm font-bold text-white font-mono">{formatBRL(meta.valor_meta)}</p>
                  </div>
                  <div className="bg-slate-800/30 p-3 rounded-lg border border-slate-700/50">
                     <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Faltam</p>
                     <p className="text-sm font-bold text-blue-400 font-mono">{formatBRL(valorRestante)}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs uppercase text-slate-400 font-bold pl-1">Valor do Aporte (R$)</Label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold">R$</span>
                      <Input 
                        type="number"
                        placeholder="0.00"
                        value={formData.valor}
                        onChange={e => setFormData({...formData, valor: e.target.value})}
                        className="bg-slate-800/50 border-slate-700/50 focus:border-emerald-500/50 focus:ring-emerald-500/20 h-14 pl-12 text-xl font-bold text-white placeholder:text-slate-600 transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <Label className="text-xs uppercase text-slate-400 font-bold pl-1">Frequência</Label>
                        <Select 
                          value={formData.frequencia} 
                          onValueChange={val => setFormData({...formData, frequencia: val})}
                        >
                           <SelectTrigger className="bg-slate-800/50 border-slate-700/50 text-white h-11 focus:ring-emerald-500/20">
                              <SelectValue />
                           </SelectTrigger>
                           <SelectContent className="bg-slate-900 border-slate-700 text-slate-200">
                              <SelectItem value="semanal">Semanal</SelectItem>
                              <SelectItem value="quinzenal">Quinzenal</SelectItem>
                              <SelectItem value="mensal">Mensal</SelectItem>
                           </SelectContent>
                        </Select>
                     </div>
                     
                     <div className="space-y-2">
                        <Label className="text-xs uppercase text-slate-400 font-bold pl-1">Início</Label>
                        <div className="relative">
                          <Input 
                            type="date"
                            value={formData.data_inicio}
                            onChange={e => setFormData({...formData, data_inicio: e.target.value})}
                            className="bg-slate-800/50 border-slate-700/50 text-white pl-10 h-11 focus:border-emerald-500/50 focus:ring-emerald-500/20"
                          />
                          <Calendar className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        </div>
                     </div>
                  </div>
                </div>

                {/* Live Preview Section */}
                {valorAporte > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gradient-to-r from-slate-800/50 to-slate-900/50 border border-slate-700/50 rounded-xl p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-400 font-medium mb-1">
                      <span>Projeção de Impacto</span>
                      <span className="flex items-center gap-1 text-emerald-400">
                        <TrendingUp className="w-3 h-3" /> +{valorAporte > 0 ? ((valorAporte/meta.valor_meta)*100).toFixed(1) : 0}%
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                       <div className="flex-1 space-y-1">
                          <div className="flex justify-between text-xs mb-1">
                             <span className="text-slate-500">Atual</span>
                             <span className="text-slate-300">{progressoAtual.toFixed(0)}%</span>
                          </div>
                          <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                             <div className="h-full bg-slate-500 rounded-full" style={{ width: `${progressoAtual}%` }}></div>
                          </div>
                       </div>
                       <div className="flex-1 space-y-1">
                          <div className="flex justify-between text-xs mb-1">
                             <span className="text-emerald-500 font-bold">Novo</span>
                             <span className="text-emerald-400 font-bold">{progressoNovo.toFixed(0)}%</span>
                          </div>
                          <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                             <div className="h-full bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]" style={{ width: `${Math.min(progressoNovo, 100)}%` }}></div>
                          </div>
                       </div>
                    </div>

                    <div className="flex items-center gap-3 mt-2 pt-2 border-t border-slate-700/50">
                       <div className="bg-blue-500/10 p-2 rounded-lg">
                          <Calculator className="w-4 h-4 text-blue-400" />
                       </div>
                       <div>
                          <p className="text-[10px] text-slate-500 uppercase font-bold">Estimativa</p>
                          <p className="text-xs text-slate-300">
                            Atingirá a meta em <span className="text-white font-bold">{estimatedMonths} meses</span>
                          </p>
                       </div>
                    </div>
                  </motion.div>
                )}

                <DialogFooter className="pt-2">
                  <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="text-slate-400 hover:text-white hover:bg-slate-800">Cancelar</Button>
                  <Button 
                    type="submit" 
                    disabled={loading || !valorAporte}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/20"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirmar Aporte"}
                  </Button>
                </DialogFooter>
              </form>
            </>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
