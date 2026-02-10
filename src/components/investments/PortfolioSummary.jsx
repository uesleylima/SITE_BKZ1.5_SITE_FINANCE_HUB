import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Wallet, TrendingUp, Percent } from 'lucide-react';

const PortfolioSummary = ({ portfolio }) => {
  if (!portfolio) return null;

  const { valor_total, rentabilidade_acumulada, rentabilidade_anualizada, distribuicao } = portfolio;

  // Format currency
  const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0);
  
  // Prepare distribution data
  const distEntries = Object.entries(distribuicao || {}).sort((a, b) => b[1] - a[1]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-700">
      
      {/* Key Metrics */}
      <Card className="md:col-span-1 bg-slate-900 text-white border-slate-800">
        <CardHeader className="pb-2">
           <CardTitle className="flex items-center gap-2 text-slate-400 text-sm uppercase tracking-wider">
              <Wallet className="w-4 h-4" /> Valor Total
           </CardTitle>
        </CardHeader>
        <CardContent>
           <div className="text-3xl font-extrabold mb-4">{formatCurrency(valor_total)}</div>
           
           <div className="grid grid-cols-2 gap-4 border-t border-slate-700 pt-4">
              <div>
                 <p className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> Rent. Acumulada
                 </p>
                 <p className={`text-lg font-bold ${rentabilidade_acumulada >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {rentabilidade_acumulada > 0 ? '+' : ''}{Number(rentabilidade_acumulada).toFixed(2)}%
                 </p>
              </div>
              <div>
                 <p className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                    <Percent className="w-3 h-3" /> % do CDI
                 </p>
                 <p className="text-lg font-bold text-blue-400">
                    {Number(rentabilidade_anualizada).toFixed(0)}%
                 </p>
              </div>
           </div>
        </CardContent>
      </Card>

      {/* Distribution Chart (Visual Representation) */}
      <Card className="md:col-span-2">
        <CardHeader>
           <CardTitle className="text-lg flex items-center gap-2">
              <PieChart className="w-5 h-5 text-blue-600" /> Distribuição por Classe
           </CardTitle>
        </CardHeader>
        <CardContent>
           <div className="space-y-4">
              {distEntries.map(([label, pct]) => (
                 <div key={label} className="space-y-1">
                    <div className="flex justify-between text-sm font-medium">
                       <span>{label}</span>
                       <span>{pct.toFixed(1)}%</span>
                    </div>
                    <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden dark:bg-slate-800">
                       <div 
                         className="h-full bg-blue-600 rounded-full" 
                         style={{ width: `${pct}%`, opacity: Math.max(0.4, pct / 100) }}
                       />
                    </div>
                 </div>
              ))}
              {distEntries.length === 0 && (
                 <p className="text-sm text-slate-500 italic">Sem dados de distribuição disponíveis.</p>
              )}
           </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PortfolioSummary;