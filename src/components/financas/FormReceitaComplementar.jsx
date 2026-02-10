
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, X, AlertCircle } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatCurrencyInput } from '@/utils/currency';

const CATEGORIAS_COMPLEMENTARES = [
  "Renda Extra",
  "Freelance",
  "Aluguel",
  "Dividendos",
  "Reembolso",
  "Outros"
];

export default function FormReceitaComplementar({ onAdd }) {
  const [isOpen, setIsOpen] = useState(false);
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [categoria, setCategoria] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!descricao.trim()) {
      setError('A descrição é obrigatória.');
      return;
    }

    const valorNumerico = Number(valor.replace(/\D/g, '')) / 100;
    if (valorNumerico <= 0) {
      setError('O valor deve ser maior que zero.');
      return;
    }

    if (!categoria) {
      setError('Selecione uma categoria.');
      return;
    }

    setLoading(true);
    try {
      await onAdd({
        descricao,
        valor_mensal: valorNumerico,
        categoria
      });
      
      // Reset form
      setDescricao('');
      setValor('');
      setCategoria('');
      setIsOpen(false);
    } catch (err) {
      // Error handled by hook
    } finally {
      setLoading(false);
    }
  };

  const handleValorChange = (e) => {
    const rawValue = e.target.value.replace(/\D/g, '');
    const formatted = formatCurrencyInput(Number(rawValue) / 100);
    setValor(formatted);
  };

  if (!isOpen) {
    return (
      <Button 
        variant="outline" 
        className="w-full border-dashed border-2 border-blue-300 text-blue-700 hover:bg-blue-50 hover:border-blue-500 font-bold" 
        onClick={() => setIsOpen(true)}
      >
        <Plus className="w-4 h-4 mr-2" /> Nova Receita Complementar
      </Button>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-blue-200 p-4 shadow-sm animate-in slide-in-from-top-2">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-sm font-bold text-blue-800 flex items-center gap-2">
          <Plus className="w-4 h-4" /> Adicionar Receita
        </h3>
        <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)} className="h-6 w-6 p-0 rounded-full">
          <X className="w-4 h-4 text-slate-400" />
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {error && (
          <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 p-2 rounded border border-red-100">
            <AlertCircle className="w-3 h-3" />
            {error}
          </div>
        )}

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-600">Descrição</label>
          <Input 
            placeholder="Ex: Aluguel do Apartamento" 
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            className="h-8 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600">Categoria</label>
            <Select value={categoria} onValueChange={setCategoria}>
              <SelectTrigger className="h-8 text-sm">
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIAS_COMPLEMENTARES.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600">Valor Mensal</label>
            <Input 
              placeholder="R$ 0,00"
              value={valor}
              onChange={handleValorChange}
              className="h-8 text-sm font-bold text-emerald-700"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" size="sm" onClick={() => setIsOpen(false)} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" size="sm" className="bg-blue-600 hover:bg-blue-700 text-white" disabled={loading}>
            {loading ? 'Salvando...' : 'Salvar Receita'}
          </Button>
        </div>
      </form>
    </div>
  );
}
