
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Edit2, Trash2, Check, X, AlertCircle } from 'lucide-react';
import { formatCurrency } from '@/utils/format';
import { formatCurrencyInput } from '@/utils/currency';
import ModalConfirmacao from '@/components/shared/ModalConfirmacao';

const CATEGORIAS_COMPLEMENTARES = [
  "Renda Extra",
  "Freelance",
  "Aluguel",
  "Dividendos",
  "Reembolso",
  "Outros"
];

export default function ItemReceitaComplementar({ item, onDelete, onUpdate }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    descricao: item.descricao,
    valor_mensal: formatCurrencyInput(item.valor_mensal),
    categoria: item.categoria
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleEdit = () => {
    setFormData({
      descricao: item.descricao,
      valor_mensal: formatCurrencyInput(item.valor_mensal),
      categoria: item.categoria
    });
    setIsEditing(true);
    setError('');
  };

  const handleCancel = () => {
    setIsEditing(false);
    setError('');
  };

  const handleSave = async () => {
    setError('');
    
    if (!formData.descricao.trim()) {
      setError('Descrição é obrigatória');
      return;
    }

    const valorNumerico = Number(formData.valor_mensal.replace(/\D/g, '')) / 100;
    if (valorNumerico <= 0) {
      setError('Valor deve ser maior que zero');
      return;
    }

    setLoading(true);
    try {
      await onUpdate(item.id, {
        descricao: formData.descricao,
        valor_mensal: valorNumerico,
        categoria: formData.categoria
      });
      setIsEditing(false);
    } catch (err) {
      setError('Erro ao salvar alterações');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await onDelete(item.id);
    } catch (err) {
      // Error handled by parent/hook
    } finally {
      setLoading(false);
      setShowDeleteModal(false);
    }
  };

  if (isEditing) {
    return (
      <div className="p-3 bg-blue-50/50 border border-blue-200 rounded-lg shadow-sm animate-in fade-in zoom-in-95">
        <div className="space-y-3">
          {error && (
            <div className="text-xs text-red-600 flex items-center gap-1 bg-red-50 p-2 rounded">
              <AlertCircle className="w-3 h-3" /> {error}
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
            <div className="md:col-span-4">
              <Input
                value={formData.descricao}
                onChange={(e) => setFormData({...formData, descricao: e.target.value})}
                placeholder="Descrição"
                className="h-8 text-sm bg-white"
              />
            </div>
            
            <div className="md:col-span-3">
              <Select 
                value={formData.categoria} 
                onValueChange={(val) => setFormData({...formData, categoria: val})}
              >
                <SelectTrigger className="h-8 text-sm bg-white">
                  <SelectValue placeholder="Categoria" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIAS_COMPLEMENTARES.map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-3">
              <Input
                value={formData.valor_mensal}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, '');
                  setFormData({...formData, valor_mensal: formatCurrencyInput(Number(raw)/100)});
                }}
                className="h-8 text-sm font-bold text-emerald-700 bg-white"
                placeholder="R$ 0,00"
              />
            </div>

            <div className="md:col-span-2 flex justify-end gap-1">
              <Button size="sm" variant="ghost" onClick={handleCancel} disabled={loading} className="h-8 w-8 p-0">
                <X className="w-4 h-4 text-slate-500" />
              </Button>
              <Button size="sm" onClick={handleSave} disabled={loading} className="h-8 w-8 p-0 bg-green-600 hover:bg-green-700">
                <Check className="w-4 h-4 text-white" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-lg shadow-sm hover:shadow-md transition-all group">
        <div className="flex-1 min-w-0 mr-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm text-slate-700 truncate">{item.descricao}</span>
            <span className="text-[10px] px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full uppercase font-bold tracking-wider whitespace-nowrap">
              {item.categoria}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">Mensal</p>
        </div>
        
        <div className="flex items-center gap-3 flex-shrink-0">
          <span className="font-bold text-emerald-700 whitespace-nowrap">{formatCurrency(item.valor_mensal)}</span>
          
          <div className="flex items-center gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8 text-slate-400 hover:text-blue-600 hover:bg-blue-50"
              onClick={handleEdit}
            >
              <Edit2 className="w-4 h-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8 text-slate-400 hover:text-rose-600 hover:bg-rose-50"
              onClick={() => setShowDeleteModal(true)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <ModalConfirmacao 
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Excluir receita"
        description={`Tem certeza que deseja excluir "${item.descricao}"? O valor será subtraído do seu total.`}
        confirmText="Excluir"
        isDangerous={true}
        loading={loading}
      />
    </>
  );
}
