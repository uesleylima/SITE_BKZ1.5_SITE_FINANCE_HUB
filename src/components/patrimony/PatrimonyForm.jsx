import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { patrimonioService } from '@/services/patrimonyService';
import { Loader2 } from 'lucide-react';

const PatrimonyForm = ({ open, onOpenChange, assetToEdit, userId, onSuccess }) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    asset_type: 'Outro',
    name: '',
    estimated_value: '',
    description: ''
  });

  useEffect(() => {
    if (assetToEdit) {
      setFormData(assetToEdit);
    } else {
      setFormData({ asset_type: 'Outro', name: '', estimated_value: '', description: '' });
    }
  }, [assetToEdit, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!formData.name || !formData.estimated_value) {
        throw new Error("Nome e Valor são obrigatórios.");
      }

      if (assetToEdit) {
        await patrimonioService.updateManualAsset(assetToEdit.id, formData);
        toast({ title: "Ativo atualizado!", className: "bg-green-600 text-white" });
      } else {
        await patrimonioService.addManualAsset(userId, formData);
        toast({ title: "Ativo adicionado!", className: "bg-green-600 text-white" });
      }
      
      onSuccess();
      onOpenChange(false);
    } catch (error) {
      toast({ title: "Erro ao salvar", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{assetToEdit ? 'Editar Ativo' : 'Adicionar Novo Ativo'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Tipo de Ativo</Label>
            <Select 
              value={formData.asset_type} 
              onValueChange={(val) => setFormData({...formData, asset_type: val})}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Imóvel">Imóvel</SelectItem>
                <SelectItem value="Veículo">Veículo</SelectItem>
                <SelectItem value="Empresa">Empresa / Sociedade</SelectItem>
                <SelectItem value="Outro">Outro (Joias, Obras de arte, etc)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Nome / Identificação</Label>
            <Input 
              value={formData.name} 
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="Ex: Apartamento Centro"
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Valor Estimado (R$)</Label>
            <Input 
              type="number"
              value={formData.estimated_value} 
              onChange={(e) => setFormData({...formData, estimated_value: e.target.value})}
              placeholder="0,00"
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Descrição (Opcional)</Label>
            <Textarea 
              value={formData.description || ''} 
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              placeholder="Detalhes adicionais..."
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Salvar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default PatrimonyForm;