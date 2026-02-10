
import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, CheckCircle, TrendingUp, ArrowRight, Building2 } from 'lucide-react';
import { formatarMoedaBRL } from '@/utils/currency';
import { Link } from 'react-router-dom';

export default function ReconciliationPatrimonio({ 
  data, 
  loading, 
  error,
  onNavigate 
}) {
  if (loading) {
    return <Skeleton className="h-48 w-full bg-slate-800/50 rounded-xl" />;
  }

  // Handle error or missing ID
  if (error || (data && !data.entendendoVoceId)) {
    return (
      <Card className="bg-slate-900/50 border-slate-800 p-6 flex flex-col items-center justify-center text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-slate-600" />
        <div>
          <h3 className="text-white font-medium">Reconciliação Indisponível</h3>
          <p className="text-sm text-slate-400">Complete a jornada "Entendendo Você" para habilitar esta análise.</p>
        </div>
        <Link to="/entendendo-voce">
            <Button variant="outline" className="border-cyan-900 text-cyan-500 hover:bg-cyan-950/30">
                Ir para Entendendo Você
            </Button>
        </Link>
      </Card>
    );
  }

  // Safe destructuring
  const estimado = Number(data?.estimadoPatrimonio) || 0;
  const mapeado = Number(data?.patrimonioTotal) || 0;
  
  const diferencaAbs = Math.abs(mapeado - estimado);
  const diferencaReal = mapeado - estimado;
  
  // Avoid division by zero
  const percentualAbs = estimado > 0 ? (diferencaAbs / estimado) * 100 : 0;
  const percentualReal = estimado > 0 ? (diferencaReal / estimado) * 100 : 0;
  
  const alerta = percentualAbs > 5;
  const isPositive = diferencaReal >= 0;

  return (
    <Card className={`overflow-hidden relative group transition-all duration-300 border ${alerta ? 'bg-slate-900 border-red-900/30' : 'bg-slate-900 border-cyan-900/30'}`}>
      {/* Background decoration */}
      <div className={`absolute top-0 left-0 w-1 h-full ${alerta ? 'bg-red-500/50' : 'bg-cyan-500/50'}`} />
      
      <div className="p-6 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
             <div className="p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                <Building2 className="w-6 h-6" />
             </div>
             <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  Reconciliação Patrimonial
                </h3>
                <p className="text-sm text-slate-400">Comparativo Estimado vs. Mapeado</p>
             </div>
          </div>
          
          <div className={`px-3 py-1.5 rounded-full border text-xs font-bold flex items-center gap-2 self-start md:self-center ${alerta ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'}`}>
              {alerta ? (
                <>
                  <AlertCircle className="w-4 h-4" />
                  <span>Divergência: {percentualAbs.toFixed(1)}%</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>Compatível</span>
                </>
              )}
          </div>
        </div>

        {/* Comparison Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative">
           {/* Visual separator for desktop */}
           <div className="hidden md:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-px h-16 bg-slate-800" />

           {/* Left: Estimado */}
           <div className="space-y-2">
              <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold flex items-center gap-2">
                 <span>📊</span> Estimado (Entendendo Você)
              </p>
              <p className="text-2xl md:text-3xl font-mono text-slate-300 font-medium opacity-90 tracking-tight">
                {formatarMoedaBRL(estimado)}
              </p>
           </div>
           
           {/* Right: Mapeado */}
           <div className="space-y-2 md:text-right">
              <p className="text-xs text-cyan-400 uppercase tracking-wider font-bold flex items-center gap-2 md:justify-end">
                 <span>📈</span> Mapeado Agora (Seus Investimentos)
              </p>
              <p className="text-3xl md:text-4xl font-mono text-white font-bold tracking-tight">
                {formatarMoedaBRL(mapeado)}
              </p>
           </div>
        </div>

        {/* Difference Section */}
        <div className={`p-5 rounded-xl border flex flex-col md:flex-row items-center justify-between gap-6 ${alerta ? 'bg-red-950/20 border-red-900/50' : 'bg-cyan-950/20 border-cyan-900/50'}`}>
           <div className="flex items-start gap-4 w-full md:w-auto">
               <div className={`p-2 rounded-full mt-1 shrink-0 ${alerta ? 'bg-red-500/20 text-red-400' : 'bg-cyan-500/20 text-cyan-400'}`}>
                  {alerta ? <AlertCircle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
               </div>
               <div>
                  <div className="flex items-center gap-2 mb-1">
                      <p className={`text-xs font-bold uppercase ${alerta ? 'text-red-400' : 'text-cyan-400'}`}>
                          Diferença
                      </p>
                  </div>
                  
                  <p className={`text-2xl font-mono font-bold ${alerta ? 'text-red-200' : 'text-cyan-200'}`}>
                     {formatarMoedaBRL(diferencaAbs)}
                  </p>
                  
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span className={`text-sm font-bold ${alerta ? 'text-red-300' : 'text-cyan-300'}`}>
                         {isPositive ? '+' : ''}{percentualReal.toFixed(1)}%
                      </span>
                      <span className={`text-xs ${alerta ? 'text-red-400/80' : 'text-cyan-400/80'}`}>
                          {isPositive ? 'acima do estimado' : 'abaixo do estimado'}
                      </span>
                  </div>
               </div>
           </div>
           
           {alerta && (
               <Button 
                 onClick={() => onNavigate(1)} 
                 className="bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-900/20 w-full md:w-auto shrink-0 font-medium"
               >
                  Revisar Instituições <ArrowRight className="w-4 h-4 ml-2" />
               </Button>
           )}
        </div>
      </div>
    </Card>
  );
}
