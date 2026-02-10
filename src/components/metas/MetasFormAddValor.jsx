import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { metasService } from '@/services/metasService';
import { metasUtils } from '@/utils/metasUtils';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, TrendingUp } from 'lucide-react';

const MetasFormAddValor = ({ meta, open, onOpenChange, onSuccess }) => {
  const { toast } = useToast();
  const [valorAporte, setValorAporte] = useState('');
  const [loading, setLoading] = useState(false);

  if (!meta) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const aporte = parseFloat(valorAporte);
    if (!aporte || aporte <= 0) return;

    setLoading(true);
    try {
      const novoTotal = Number(meta.valor_atual) + aporte;
      await metasService.addValorToMeta(meta.id, novoTotal);
      
      toast({ title: "Aporte registrado!", description: `Novo total: ${metasUtils.formatCurrency(novoTotal)}` });
      setValorAporte('');
      onSuccess();
      onOpenChange(false);
    } catch (error) {
      toast({ title: "Erro ao aportar", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
             <TrendingUp className="w-5 h-5 text-green-600" /> 
             Novo Aporte
          </DialogTitle>
        </DialogHeader>
        
        <div className="py-4 space-y-4">
           <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg text-center">
              <p className="text-sm text-slate-500">Meta: <strong>{meta.titulo}</strong></p>
              <div className="grid grid-cols-2 gap-4 mt-2 text-sm">
                 <div>
                    <span className="block text-slate-400 text-xs">Atual</span>
                    <span className="font-bold">{metasUtils.formatCurrency(meta.valor_atual)}</span>
                 </div>
                 <div>
                    <span className="block text-slate-400 text-xs">Alvo</span>
                    <span className="font-bold">{metasUtils.formatCurrency(meta.valor_meta)}</span>
                 </div>
              </div>
           </div>

           <div className="space-y-2">
              <Label>Valor do Aporte (R$)</Label>
              <Input 
                 type="number" 
                 value={valorAporte}
                 onChange={e => setValorAporte(e.target.value)}
                 placeholder="0.00"
                 className="text-lg font-bold"
                 autoFocus
                 min="0.01"
                 step="0.01"
              />
           </div>
        </div>

        <DialogFooter>
           <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
           <Button onClick={handleSubmit} disabled={loading || !valorAporte} className="bg-green-600 hover:bg-green-700 text-white">
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Confirmar Aporte
           </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default MetasFormAddValor;