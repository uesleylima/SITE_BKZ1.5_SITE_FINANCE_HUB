
import React from 'react';
import { Card } from '@/components/ui/card';
import { formatBRL } from '@/utils/currency';
import { TrendingUp, Calendar, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function PredictiveInsights({ currentData }) {
  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const daysPassed = today.getDate();
  const daysRemaining = daysInMonth - daysPassed;

  // Simple Linear Projection
  const dailySpend = (currentData?.gastos || 0) / Math.max(daysPassed, 1);
  const projectedExtra = dailySpend * daysRemaining;
  const projectedTotal = (currentData?.gastos || 0) + projectedExtra;
  
  const projectedBalance = (currentData?.receitas || 0) - projectedTotal;
  const isProjectedPositive = projectedBalance >= 0;

  return (
    <Card className="bg-slate-900/50 border border-white/10 p-4">
       <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2">
             <div className="p-1.5 bg-indigo-500/20 rounded text-indigo-400">
                <Calendar className="w-4 h-4" />
             </div>
             <h4 className="text-sm font-bold text-white">Projeção do Mês</h4>
          </div>
          <span className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-400 font-mono">
             Dia {daysPassed}/{daysInMonth}
          </span>
       </div>

       <div className="flex items-end gap-2 h-16 mb-4 px-1">
          {[...Array(10)].map((_, i) => (
             <div 
               key={i} 
               className={cn(
                  "flex-1 rounded-t-sm opacity-50",
                  i >= (daysPassed / daysInMonth) * 10 ? "bg-slate-700/30" : "bg-indigo-500"
               )}
               style={{ height: `${30 + Math.random() * 70}%` }}
             />
          ))}
       </div>

       <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-3">
          <div>
             <p className="text-[10px] text-slate-500 uppercase tracking-wide">Gasto Projetado</p>
             <p className="text-sm font-bold text-white">{formatBRL(projectedTotal)}</p>
          </div>
          <div>
             <p className="text-[10px] text-slate-500 uppercase tracking-wide">Saldo Final Est.</p>
             <p className={cn("text-sm font-bold", isProjectedPositive ? "text-emerald-400" : "text-rose-400")}>
                {formatBRL(projectedBalance)}
             </p>
          </div>
       </div>
       
       {!isProjectedPositive && (
          <div className="mt-3 flex items-center gap-2 text-[10px] text-rose-300 bg-rose-950/30 p-2 rounded">
             <AlertTriangle className="w-3 h-3" />
             <span>Risco de fechar no vermelho.</span>
          </div>
       )}
    </Card>
  );
}
