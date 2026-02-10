import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { metasUtils } from '@/utils/metasUtils';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Link2, Plus, Edit3 } from 'lucide-react';
import { metasService } from '@/services/metasService';

const iconsList = ['target', 'rocket', 'home', 'car', 'plane', 'school', 'heart', 'shield', 'wallet', 'phone', 'laptop', 'bike', 'gift'];

const MetasFormInteligente = ({ open, onOpenChange, userId, mode = 'CREATE', initialData, onLinkSuccess, planningItemId }) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    titulo: '',
    descricao: '',
    valor_meta: '',
    prazo_meses: '',
    icone: 'target',
    valor_atual: 0,
    categoria: ''
  });

  useEffect(() => {
    if (open && initialData) {
      setFormData({
        titulo: initialData.titulo || '',
        descricao: initialData.descricao || '',
        valor_meta: initialData.valor_meta || '',
        prazo_meses: initialData.prazo_meses || '',
        icone: initialData.icone || 'target',
        valor_atual: initialData.valor_atual || 0,
        categoria: initialData.categoria || ''
      });
    } else if (open) {
       setFormData({
          titulo: '',
          descricao: '',
          valor_meta: '',
          prazo_meses: '',
          icone: 'target',
          valor_atual: 0,
          categoria: ''
       });
    }
  }, [initialData, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let result;
      
      if (mode === 'UPDATE' && initialData?.id) {
         // Update existing meta linked to planning
         result = await metasService.updateMeta(initialData.id, formData);
         
         // If we have a planning ID, ensure link exists (idempotent usually)
         if (planningItemId) {
            await metasService.linkMetaToPlanning(initialData.id, planningItemId);
         }
         
         toast({ title: "Meta atualizada e vinculada!" });
      } else {
         // Create new meta linked to planning
         const newMeta = {
            ...formData,
            origem: 'Planejamento',
            planning_item_id: planningItemId
         };
         result = await metasService.addMeta(userId, newMeta);
         toast({ title: "Nova meta criada e vinculada!" });
      }

      onLinkSuccess && onLinkSuccess(result);
      onOpenChange(false);
    } catch (error) {
      console.error(error);
      toast({ title: "Erro ao salvar meta", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const calculatedCategory = formData.prazo_meses ? metasUtils.determineCategoria(formData.prazo_meses) : '-';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {mode === 'UPDATE' ? <Edit3 className="w-5 h-5 text-blue-500" /> : <Plus className="w-5 h-5 text-green-500" />}
            {mode === 'UPDATE' ? 'Atualizar Meta Vinculada' : 'Criar Meta do Planejamento'}
          </DialogTitle>
        </DialogHeader>

        {mode === 'UPDATE' && (
           <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg flex items-start gap-3 mb-2">
              <Link2 className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                 <p className="text-sm font-bold text-blue-800 dark:text-blue-300">Vinculando a uma meta existente</p>
                 <p className="text-xs text-blue-600 dark:text-blue-400">As alterações aqui atualizarão sua meta global.</p>
              </div>
           </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="grid grid-cols-4 gap-4 items-start">
             <div className="col-span-3 space-y-2">
                <Label>Título da Meta</Label>
                <Input 
                  value={formData.titulo} 
                  onChange={e => setFormData({...formData, titulo: e.target.value})}
                  placeholder="Ex: Reserva de Emergência"
                  required 
                />
             </div>
             <div className="space-y-2">
                <Label>Ícone</Label>
                <Select value={formData.icone} onValueChange={v => setFormData({...formData, icone: v})}>
                   <SelectTrigger>
                      <SelectValue />
                   </SelectTrigger>
                   <SelectContent>
                      {iconsList.map(icon => (
                         <SelectItem key={icon} value={icon}>
                            <div className="flex items-center">
                               {React.createElement(metasUtils.getIconComponent(icon), { className: "w-4 h-4" })}
                            </div>
                         </SelectItem>
                      ))}
                   </SelectContent>
                </Select>
             </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-2">
                <Label>Valor Alvo (R$)</Label>
                <Input 
                   type="number"
                   value={formData.valor_meta}
                   onChange={e => setFormData({...formData, valor_meta: e.target.value})}
                   placeholder="0.00"
                   required
                   min="0"
                   step="0.01"
                />
             </div>
             <div className="space-y-2">
                <Label>Prazo (Meses)</Label>
                <Input 
                   type="number"
                   value={formData.prazo_meses}
                   onChange={e => setFormData({...formData, prazo_meses: e.target.value})}
                   placeholder="Ex: 12"
                   required
                   min="1"
                />
             </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-2">
                 <Label>Já acumulado (R$)</Label>
                 <Input 
                    type="number"
                    value={formData.valor_atual}
                    onChange={e => setFormData({...formData, valor_atual: e.target.value})}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                 />
             </div>
             <div className="flex items-end pb-2">
                 <div className="bg-slate-50 dark:bg-slate-900 p-2 rounded-md w-full flex justify-between items-center text-sm border">
                    <span className="text-slate-500 text-xs">Categoria:</span>
                    <span className={`font-bold text-xs px-2 py-0.5 rounded ${metasUtils.getCategoriaBadgeColor(calculatedCategory)}`}>
                       {calculatedCategory}
                    </span>
                 </div>
             </div>
          </div>

          <div className="space-y-2">
             <Label>Descrição (Opcional)</Label>
             <Textarea 
                value={formData.descricao || ''}
                onChange={e => setFormData({...formData, descricao: e.target.value})}
                placeholder="Detalhes sobre este objetivo..."
             />
          </div>

          <DialogFooter>
             <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
             <Button type="submit" disabled={loading} className="bg-black text-white hover:bg-slate-800">
                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {mode === 'UPDATE' ? 'Salvar Vínculo' : 'Criar Meta'}
             </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default MetasFormInteligente;