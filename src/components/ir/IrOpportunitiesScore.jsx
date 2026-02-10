
import React from 'react';
import { Card } from '@/components/ui/card';
import { TrendingUp } from 'lucide-react';

export default function IrOpportunitiesScore({ data }) {
  // Simple scoring logic based on generic potential
  let score = 0;
  if ((data.totalIncome || 0) > 50000) score += 2;
  if ((data.dependents?.length || 0) > 0) score += 2;
  if ((data.deductions?.length || 0) > 0) score += 1;
  if ((data.assets?.length || 0) > 0) score += 1;

  let level = 'Baixo';
  let color = 'text-blue-400';
  let bg = 'bg-blue-500/20';

  if (score >= 5) {
      level = 'Alto';
      color = 'text-green-400';
      bg = 'bg-green-500/20';
  } else if (score >= 3) {
      level = 'Médio';
      color = 'text-yellow-400';
      bg = 'bg-yellow-500/20';
  }

  return (
    <Card className="bg-gradient-to-r from-slate-900 to-slate-800 border-slate-700 p-4 rounded-xl flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
            <div className={`p-3 rounded-full ${bg} ${color}`}>
                <TrendingUp className="w-6 h-6" />
            </div>
            <div>
                <h4 className="text-white font-bold">Potencial de Otimização</h4>
                <p className="text-xs text-slate-400">Baseado no seu perfil fiscal atual</p>
            </div>
        </div>
        
        <div className="text-right">
             <span className={`text-2xl font-bold ${color}`}>{level}</span>
             <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Nível</p>
        </div>
    </Card>
  );
}
