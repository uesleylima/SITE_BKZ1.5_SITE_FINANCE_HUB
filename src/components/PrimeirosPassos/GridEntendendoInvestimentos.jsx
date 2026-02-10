import React from 'react';
import { Upload, AlertCircle } from 'lucide-react';

export default function GridEntendendoInvestimentos() {
  return (
    <div className="w-full bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
      <div className="flex justify-center mb-4">
        <Upload className="w-12 h-12 text-blue-400" />
      </div>
      <h3 className="text-lg font-semibold text-slate-800 mb-2">
        Entendendo os seus investimentos
      </h3>
      <p className="text-sm text-slate-600 mb-4">
        Faça upload do seu portfólio para análise detalhada
      </p>
      <div className="flex items-center justify-center gap-2 text-sm text-blue-600">
        <AlertCircle className="w-4 h-4" />
        <span>Conteúdo em construção</span>
      </div>
    </div>
  );
}