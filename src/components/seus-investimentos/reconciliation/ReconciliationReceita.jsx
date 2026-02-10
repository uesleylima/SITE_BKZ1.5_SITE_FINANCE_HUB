
import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { formatarMoedaBRL } from '@/utils/currency';
import { Link } from 'react-router-dom';

export default function ReconciliationReceita({ 
  data, 
  loading, 
  error,
  onNavigate 
}) {
  if (loading) {
    return <Skeleton className="h-48 w-full bg-slate-800/50 rounded-xl" />;
  }

  // Fix: Handle undefined data object safely
  if (error || !data || !data.entendendoVoceId) {
    return (
      <Card className="bg-slate-900/50 border-slate-800 p-6 flex flex-col items-center justify-center text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-slate-600" />
        <div>
          <h3 className="text-white font-medium">Reconciliação Indisponível</h3>
          <p className="text-sm text-slate-400">Complete a jornada "Entendendo Você" para habilitar esta análise.</p>
        </div>
        <Link to="/entendendo-voce">
            <Button variant="outline" className="border-emerald-900 text-emerald-500 hover:bg-emerald-950/30">
                Ir para Entendendo Você
            </Button>
        </Link>
      </Card>
    );
  }

  const { estimada = 0, mapeada = 0, diferenca = 0, percentual = 0, alerta = false } = data;

  return (
    <Card className="bg-slate-900 border-slate-800 overflow-hidden relative group animate-in fade-in duration-500 delay-100">
      <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500/50" />
      
      <div className="p-6 space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              Reconciliação de Receita
              {alerta ? (
                <AlertCircle className="w-5 h-5 text-red-500 animate-pulse" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              )}
            </h3>
            <p className="text-sm text-slate-400 mt-1">Renda Estimada vs. Fontes Mapeadas</p>
          </div>
          {alerta && (
            <div className="px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-xs font-bold text-red-400">
              Divergência: {percentual.toFixed(1)}%
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-8 relative">
           {/* Connector Line */}
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-px h-12 bg-slate-700 md:w-12 md:h-px" />

           <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-1">Estimada (Entendendo Você)</p>
              <p className="text-xl font-mono text-slate-300 font-medium opacity-80">{formatarMoedaBRL(estimada)}</p>
           </div>
           
           <div className="text-right">
              <p className="text-xs text-emerald-500 uppercase tracking-wider font-bold mb-1">Mapeada Agora</p>
              <p className="text-2xl font-mono text-white font-bold">{formatarMoedaBRL(mapeada)}</p>
           </div>
        </div>

        <div className={`p-4 rounded-lg border flex flex-col md:flex-row md:items-center justify-between gap-4 ${alerta ? 'bg-red-950/20 border-red-900/50' : 'bg-emerald-950/20 border-emerald-900/50'}`}>
           <div>
              <p className={`text-xs font-bold uppercase ${alerta ? 'text-red-400' : 'text-emerald-400'}`}>Diferença</p>
              <p className={`text-lg font-mono font-bold ${alerta ? 'text-red-200' : 'text-emerald-200'}`}>
                 {formatarMoedaBRL(diferenca)}
              </p>
           </div>
           
           {alerta && (
               <div className="flex gap-2">
                   <Button 
                     onClick={() => onNavigate && onNavigate(4)} // Phase 4 (Negócios)
                     size="sm" 
                     variant="outline"
                     className="bg-transparent border-red-800 text-red-400 hover:bg-red-950/50 text-xs"
                   >
                      Negócios
                   </Button>
                   <Button 
                     onClick={() => onNavigate && onNavigate(5)} // Phase 5 (Imóveis)
                     size="sm" 
                     variant="outline"
                     className="bg-transparent border-red-800 text-red-400 hover:bg-red-950/50 text-xs"
                   >
                      Imóveis
                   </Button>
               </div>
           )}
        </div>
      </div>
    </Card>
  );
}
