
import React from 'react';
import { Loader2, TrendingUp } from 'lucide-react';
import { formatCurrency } from '@/utils/format';
import ItemReceitaComplementar from './ItemReceitaComplementar';

export default function ListaReceitasComplementares({ receitas, loading, onDelete, onUpdate, total }) {
  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {receitas.length === 0 ? (
        <div className="text-center py-8 border-2 border-dashed border-slate-100 rounded-lg">
          <p className="text-sm text-slate-400">Nenhuma receita complementar adicionada.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {receitas.map((receita) => (
            <ItemReceitaComplementar
              key={receita.id}
              item={receita}
              onDelete={onDelete}
              onUpdate={onUpdate}
            />
          ))}
        </div>
      )}

      {total > 0 && (
        <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-lg flex items-center justify-between mt-4">
           <div className="flex items-center gap-2">
             <div className="p-2 bg-emerald-100 rounded-full">
               <TrendingUp className="w-4 h-4 text-emerald-600" />
             </div>
             <span className="text-sm font-bold text-emerald-800">Total Complementar</span>
           </div>
           <span className="text-lg font-black text-emerald-700">{formatCurrency(total)}</span>
        </div>
      )}
    </div>
  );
}
