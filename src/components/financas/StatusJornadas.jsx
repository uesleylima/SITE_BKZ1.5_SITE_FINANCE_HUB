import React from 'react';
import { CheckCircle2, Circle, ArrowRight, Loader2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useIntegracaoJornadas } from '@/hooks/useIntegracaoJornadas';

export default function StatusJornadas() {
  const navigate = useNavigate();
  const { jornadas, progressoGeral, loading } = useIntegracaoJornadas();

  const getRoute = (key) => {
    switch(key) {
      case 'entendendo_voce': return '/jornada/entendendo-voce';
      case 'entendendo_despesas': return '/jornada/despesas'; // Hypothetical route
      case 'planejamento': return '/planejamento';
      case 'investimentos': return '/seu-investimentos';
      default: return '#';
    }
  };

  if (loading) {
    return (
      <div className="p-4 border border-emerald-100 rounded-lg bg-emerald-50/30 flex items-center justify-center gap-2 text-emerald-600 text-sm">
        <Loader2 className="w-4 h-4 animate-spin" /> Carregando status das jornadas...
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide">Suas Jornadas Financeiras</h3>
        <span className="text-xs font-bold bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">
          {progressoGeral}% Completo
        </span>
      </div>

      <Progress value={progressoGeral} className="h-2 bg-slate-100" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
        {Object.entries(jornadas).map(([key, data]) => (
          <div 
            key={key}
            className={`
              p-3 rounded-lg border flex items-center justify-between group cursor-pointer transition-all hover:shadow-md
              ${data.completed 
                ? 'bg-emerald-50 border-emerald-100' 
                : data.status === 'em_andamento' 
                  ? 'bg-blue-50 border-blue-100' 
                  : 'bg-slate-50 border-slate-100 opacity-70'}
            `}
            onClick={() => navigate(getRoute(key))}
          >
            <div className="flex items-center gap-3">
              {data.completed ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              ) : (
                <Circle className={`w-5 h-5 ${data.status === 'em_andamento' ? 'text-blue-400' : 'text-slate-300'}`} />
              )}
              
              <div>
                <p className={`text-xs font-bold uppercase ${data.completed ? 'text-emerald-800' : 'text-slate-700'}`}>
                  {data.label}
                </p>
                <p className="text-[10px] text-slate-500 capitalize">
                  {data.status.replace('_', ' ')}
                </p>
              </div>
            </div>
            
            <ArrowRight className={`w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity ${data.completed ? 'text-emerald-400' : 'text-slate-400'}`} />
          </div>
        ))}
      </div>
    </div>
  );
}