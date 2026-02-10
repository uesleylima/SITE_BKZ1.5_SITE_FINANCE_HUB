
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { metasService } from '@/services/metasService';
import { metasUtils } from '@/utils/metasUtils';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, TrendingUp, DollarSign, Wallet } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

const AportarModal = ({ meta, open, onOpenChange, onSuccess }) => {
  const { toast } = useToast();
  const [valorAporte, setValorAporte] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!meta) return null;

  const quickAmounts = [50, 100, 200, 500, 1000];

  const handleAmountClick = (amount) => {
    setValorAporte(amount.toString());
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    const aporte = parseFloat(valorAporte);
    
    if (isNaN(aporte) || aporte <= 0) {
      setError('Por favor, insira um valor positivo.');
      return;
    }

    setLoading(true);
    try {
      const novoTotal = Number(meta.valor_atual) + aporte;
      await metasService.addValorToMeta(meta.id, novoTotal);
      
      toast({ 
        title: "Aporte realizado com sucesso!", 
        description: `Novo total acumulado: ${metasUtils.formatCurrency(novoTotal)}`,
        className: "bg-emerald-900 border-emerald-800 text-white"
      });
      
      setValorAporte('');
      if (onSuccess) onSuccess();
      onOpenChange(false);
    } catch (error) {
      console.error(error);
      toast({ 
        title: "Erro ao realizar aporte", 
        description: error.message, 
        variant: "destructive" 
      });
    } finally {
      setLoading(false);
    }
  };

  const remaining = Number(meta.valor_meta) - Number(meta.valor_atual);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[420px] bg-gradient-to-br from-slate-900 to-slate-950 border-slate-800 text-white shadow-2xl p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-4 border-b border-slate-800/50 bg-slate-900/50">
          <DialogTitle className="flex items-center gap-3 text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
             <div className="p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
               <TrendingUp className="w-5 h-5 text-emerald-400" /> 
             </div>
             Realizar Aporte
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
           <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800 space-y-3 shadow-inner">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-slate-400 font-medium">Meta Selecionada</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  {meta.categoria}
                </span>
              </div>
              
              <div className="flex items-center gap-3">
                 <div className="h-10 w-1 rounded-full bg-emerald-500" />
                 <div>
                    <h3 className="font-bold text-lg text-white leading-tight">{meta.titulo}</h3>
                    <p className="text-xs text-slate-500">
                      Faltam <span className="text-emerald-400 font-medium">{metasUtils.formatCurrency(remaining)}</span> para atingir o objetivo
                    </p>
                 </div>
              </div>
           </div>

           <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="valor" className="text-slate-300 text-xs uppercase font-bold tracking-wider">Valor do Aporte (R$)</Label>
                <div className="relative group">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-400 transition-colors">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <Input 
                     id="valor"
                     type="number" 
                     value={valorAporte}
                     onChange={e => {
                       setValorAporte(e.target.value);
                       setError('');
                     }}
                     placeholder="0.00"
                     className={cn(
                       "pl-10 h-12 bg-slate-950/50 border-slate-800 text-white placeholder:text-slate-600 focus:border-emerald-500/50 focus:ring-emerald-500/20 transition-all font-mono text-lg font-medium",
                       error && "border-red-500/50 focus:ring-red-500/20"
                     )}
                     autoFocus
                     min="0.01"
                     step="0.01"
                  />
                </div>
                <AnimatePresence>
                  {error && (
                    <motion.p 
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      className="text-xs text-red-400 font-medium ml-1"
                    >
                      {error}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-slate-500 font-medium">Sugestões Rápidas</Label>
                <div className="flex flex-wrap gap-2">
                  {quickAmounts.map(amount => (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => handleAmountClick(amount)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700 text-slate-300 text-xs hover:bg-emerald-950/30 hover:border-emerald-500/30 hover:text-emerald-400 transition-all active:scale-95"
                    >
                      + {amount}
                    </button>
                  ))}
                </div>
              </div>
           </div>
        </form>

        <DialogFooter className="p-6 pt-2 bg-slate-900/30 border-t border-slate-800/50 gap-3">
           <Button 
             variant="ghost" 
             onClick={() => onOpenChange(false)}
             className="text-slate-400 hover:text-white hover:bg-slate-800/50 h-11"
           >
             Cancelar
           </Button>
           <Button 
             onClick={handleSubmit} 
             disabled={loading} 
             className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white h-11 px-8 shadow-lg shadow-emerald-900/20 transition-all hover:scale-[1.02]"
           >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processando...
                </>
              ) : (
                <>
                  <Wallet className="w-4 h-4 mr-2" />
                  Confirmar Aporte
                </>
              )}
           </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AportarModal;
