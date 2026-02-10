import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { metasService } from '@/services/metasService';
import { metasUtils } from '@/utils/metasUtils';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, TrendingUp, CheckCircle2, ArrowRight } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';

const DistributeSurplusModal = ({ isOpen, onClose, surplusAmount, userId, onSuccess }) => {
  const { toast } = useToast();
  const [metas, setMetas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [distributions, setDistributions] = useState({});
  const [remaining, setRemaining] = useState(surplusAmount);

  useEffect(() => {
    if (isOpen && userId) {
      loadMetas();
      setRemaining(surplusAmount);
      setDistributions({});
    }
  }, [isOpen, userId, surplusAmount]);

  const loadMetas = async () => {
    try {
      const data = await metasService.getMetas(userId);
      const activeMetas = data.filter(m => m.status !== 'completed');
      setMetas(activeMetas);
    } catch (error) {
      console.error("Failed to load metas", error);
    }
  };

  const handleDistributionChange = (metaId, value) => {
    const numValue = parseFloat(value) || 0;
    
    // Calculate new total distributed excluding current meta
    const currentDistributed = Object.entries(distributions)
      .filter(([id]) => id !== metaId)
      .reduce((sum, [_, val]) => sum + val, 0);
      
    // Prevent distributing more than available surplus
    if (currentDistributed + numValue > surplusAmount) {
       return; // Or show warning
    }

    const newDistributions = { ...distributions, [metaId]: numValue };
    if (numValue === 0) delete newDistributions[metaId];
    
    setDistributions(newDistributions);
    setRemaining(surplusAmount - (currentDistributed + numValue));
  };

  const handleDistributeEvenly = () => {
    if (metas.length === 0) return;
    const share = Math.floor((surplusAmount / metas.length) * 100) / 100;
    const newDistributions = {};
    let totalDist = 0;
    
    metas.forEach((meta, idx) => {
       if (idx === metas.length - 1) {
          // Give remainder to last to handle rounding pennies
          newDistributions[meta.id] = parseFloat((surplusAmount - totalDist).toFixed(2));
       } else {
          newDistributions[meta.id] = share;
          totalDist += share;
       }
    });
    setDistributions(newDistributions);
    setRemaining(0);
  };

  const handleConfirm = async () => {
    setLoading(true);
    try {
      // Create array of promises for updates
      const updates = Object.entries(distributions).map(async ([metaId, amount]) => {
         const meta = metas.find(m => m.id === metaId);
         if (!meta) return;
         const newTotal = Number(meta.valor_atual) + Number(amount);
         return metasService.addValorToMeta(metaId, newTotal);
      });

      await Promise.all(updates);
      
      toast({ 
        title: "Distribuição Realizada!", 
        description: `R$ ${metasUtils.formatCurrency(surplusAmount - remaining)} alocados com sucesso.`,
        className: "bg-green-600 text-white border-none"
      });
      
      onSuccess && onSuccess();
      onClose();
    } catch (error) {
      toast({ title: "Erro na distribuição", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const allocatedTotal = surplusAmount - remaining;
  const progressPercent = (allocatedTotal / surplusAmount) * 100;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] bg-slate-50 dark:bg-slate-900">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <TrendingUp className="w-6 h-6 text-green-600" />
            Distribuir Sobra Mensal
          </DialogTitle>
          <DialogDescription>
             Você tem <span className="font-bold text-green-600 text-lg">{metasUtils.formatCurrency(surplusAmount)}</span> disponíveis. 
             Aloque este valor entre seus objetivos ativos para acelerar suas conquistas.
          </DialogDescription>
        </DialogHeader>

        <div className="py-2 space-y-4">
           {/* Progress Bar */}
           <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-slate-500 uppercase">
                 <span>Alocado: {metasUtils.formatCurrency(allocatedTotal)}</span>
                 <span className={remaining < 0 ? "text-red-500" : "text-slate-500"}>
                    Restante: {metasUtils.formatCurrency(remaining)}
                 </span>
              </div>
              <Progress value={progressPercent} className="h-3" indicatorClassName="bg-green-500" />
           </div>

           <div className="flex justify-end">
              <Button variant="ghost" size="xs" onClick={handleDistributeEvenly} className="text-xs text-blue-600 hover:bg-blue-50 h-6">
                 Distribuir Igualmente
              </Button>
           </div>

           <ScrollArea className="h-[300px] pr-4 border rounded-lg bg-white dark:bg-slate-950 p-2">
              <div className="space-y-3">
                 {metas.length > 0 ? metas.map(meta => {
                    const Icon = metasUtils.getIconComponent(meta.icone);
                    const allocated = distributions[meta.id] || 0;
                    
                    return (
                       <div key={meta.id} className="flex items-center gap-3 p-3 border rounded-lg hover:border-blue-200 transition-colors bg-slate-50/50 dark:bg-slate-900/50">
                          <div className={`p-2 rounded-full shrink-0 ${metasUtils.getCategoriaBadgeColor(meta.categoria)}`}>
                             <Icon className="w-4 h-4" />
                          </div>
                          
                          <div className="flex-1 min-w-0">
                             <p className="font-bold text-sm truncate">{meta.titulo}</p>
                             <p className="text-xs text-slate-500">
                                Atual: {metasUtils.formatCurrency(meta.valor_atual)}
                             </p>
                          </div>
                          
                          <div className="w-32">
                             <div className="relative">
                                <span className="absolute left-2 top-2 text-slate-400 text-xs">R$</span>
                                <Input 
                                   type="number"
                                   className="pl-6 h-8 text-right font-bold text-sm focus:ring-green-500"
                                   placeholder="0.00"
                                   value={allocated || ''}
                                   onChange={(e) => handleDistributionChange(meta.id, e.target.value)}
                                   min="0"
                                />
                             </div>
                          </div>
                       </div>
                    );
                 }) : (
                    <div className="text-center py-10 text-slate-400">
                       <p>Nenhuma meta ativa encontrada.</p>
                       <Button variant="link" onClick={() => { onClose(); }}>Criar Metas</Button>
                    </div>
                 )}
              </div>
           </ScrollArea>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button 
             onClick={handleConfirm} 
             disabled={loading || allocatedTotal <= 0 || remaining < 0}
             className="bg-green-600 hover:bg-green-700 text-white font-bold"
          >
             {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
             Confirmar Distribuição
             <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DistributeSurplusModal;