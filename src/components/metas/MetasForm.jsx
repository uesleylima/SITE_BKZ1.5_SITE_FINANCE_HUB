import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { metasUtils } from '@/utils/metasUtils';
import { metasService } from '@/services/metasService';
import { useToast } from '@/components/ui/use-toast';
import { Loader2 } from 'lucide-react';

const iconsList = ['target', 'rocket', 'home', 'car', 'plane', 'school', 'heart', 'shield', 'wallet', 'phone', 'laptop', 'bike', 'gift'];

const MetasForm = ({ open, onOpenChange, userId, metaToEdit, onSuccess }) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    titulo: '',
    descricao: '',
    valor_meta: '',
    prazo_meses: '',
    icone: 'target'
  });

  useEffect(() => {
    if (metaToEdit) {
      setFormData(metaToEdit);
    } else {
      setFormData({ titulo: '', descricao: '', valor_meta: '', prazo_meses: '', icone: 'target' });
    }
  }, [metaToEdit, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (metaToEdit) {
        await metasService.updateMeta(metaToEdit.id, formData);
        toast({ title: "Meta atualizada com sucesso!" });
      } else {
        await metasService.addMeta(userId, formData);
        toast({ title: "Nova meta criada com sucesso!" });
      }
      onSuccess();
      onOpenChange(false);
    } catch (error) {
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
          <DialogTitle>{metaToEdit ? 'Editar Meta' : 'Nova Meta Financeira'}</DialogTitle>
        </DialogHeader>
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

          <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-md flex justify-between items-center text-sm">
             <span className="text-slate-500">Categoria Estimada:</span>
             <span className={`font-bold px-2 py-1 rounded ${metasUtils.getCategoriaBadgeColor(calculatedCategory)}`}>
                {calculatedCategory}
             </span>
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
                {metaToEdit ? 'Atualizar' : 'Criar Meta'}
             </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default MetasForm;