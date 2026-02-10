
import React, { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Clock, FileText, ArrowRight, ShieldCheck, Zap, CalendarDays } from 'lucide-react';
import { useCreditData } from '@/hooks/useCreditData';
import { creditRoutesService } from '@/services/creditRoutesService';
import { cn } from '@/lib/utils';

const RouteCard = ({ route, isSelected, onSelect }) => {
  const isBest = route.highlight;

  return (
    <Card 
      onClick={() => onSelect(route.id)}
      className={cn(
        "relative flex flex-col cursor-pointer transition-all duration-300 overflow-hidden group",
        isSelected 
            ? "border-cyan-500 bg-cyan-950/10 ring-2 ring-cyan-500/50 shadow-[0_0_30px_rgba(6,182,212,0.15)] scale-[1.02]" 
            : "border-slate-800 bg-slate-900/40 hover:bg-slate-800/60 hover:border-slate-700"
      )}
    >
        {isBest && (
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-cyan-400 via-blue-500 to-cyan-400" />
        )}
        
        <div className="p-6 flex-1 flex flex-col">
            <div className="flex justify-between items-start mb-4">
                <Badge variant="outline" className={cn(
                    "uppercase tracking-wider font-bold text-[10px]",
                    isBest ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/30" : "bg-slate-800 text-slate-400 border-slate-700"
                )}>
                    {route.badge}
                </Badge>
                {isSelected && <CheckCircle2 className="w-6 h-6 text-cyan-500" />}
            </div>

            <h3 className="text-xl font-bold text-white mb-1">{route.name}</h3>
            <p className="text-sm text-slate-400 mb-6">{route.type}</p>

            {/* KPIs */}
            <div className="grid grid-cols-2 gap-y-4 gap-x-2 mb-6">
                <div>
                    <p className="text-[10px] text-slate-500 uppercase">Parcela</p>
                    <p className="text-lg font-bold text-white">
                        {route.installment.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </p>
                </div>
                <div>
                    <p className="text-[10px] text-slate-500 uppercase">Taxa</p>
                    <p className="text-lg font-bold text-green-400">{route.rate}% a.m.</p>
                </div>
                <div>
                    <p className="text-[10px] text-slate-500 uppercase">Prazo</p>
                    <p className="text-sm font-medium text-slate-300">{route.term} meses</p>
                </div>
                <div>
                    <p className="text-[10px] text-slate-500 uppercase">Custo Total</p>
                    <p className="text-sm font-medium text-slate-300">
                        {route.totalCost.toLocaleString('pt-BR', { compactDisplay: 'short', notation: 'compact', style: 'currency', currency: 'BRL' })}
                    </p>
                </div>
            </div>

            {/* Metadata */}
            <div className="space-y-3 pt-4 border-t border-white/5 mt-auto">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Clock className="w-4 h-4 text-blue-400" />
                    <span>Liberação: <span className="text-slate-200">{route.timeToRelease}</span></span>
                </div>
                <div className="flex items-start gap-2 text-xs text-slate-400">
                    <FileText className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                    <span>{route.documents.length} documentos necessários</span>
                </div>
                <div className="bg-slate-950/50 rounded-lg p-3 text-xs leading-relaxed text-slate-400 border border-white/5">
                    <span className="text-cyan-400 font-bold mr-1">Por que esta rota?</span>
                    {route.reason}
                </div>
            </div>
        </div>

        <div className={cn(
            "p-4 flex items-center justify-center font-bold text-sm transition-colors",
            isSelected ? "bg-cyan-600/20 text-cyan-400" : "bg-slate-950/50 text-slate-500 group-hover:text-white"
        )}>
            {isSelected ? "Rota Selecionada" : "Clique para Selecionar"}
        </div>
    </Card>
  );
}

export default function CreditStep4({ preferences, onNext }) {
  const { profile, loading } = useCreditData(); // Get data context
  const [selectedRouteId, setSelectedRouteId] = useState('route-a');

  const routes = useMemo(() => {
    // Generate real routes based on prefs and data
    return creditRoutesService.generateRoutes(preferences, {}); 
  }, [preferences]);

  if (loading) return <div>Calculando rotas...</div>;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500 max-w-7xl mx-auto pb-10">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold text-white mb-3">Ofertas e Rotas Disponíveis</h2>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto">
           Identificamos 3 estratégias para o seu perfil. Selecione a rota que melhor se adapta ao seu momento.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {routes.map(route => (
            <RouteCard 
                key={route.id}
                route={route}
                isSelected={selectedRouteId === route.id}
                onSelect={setSelectedRouteId}
            />
        ))}
      </div>

      <div className="bg-blue-900/10 border border-blue-500/20 rounded-xl p-4 flex items-start gap-4 max-w-3xl mx-auto mt-8">
          <div className="p-2 bg-blue-500/20 rounded-full shrink-0">
             <ShieldCheck className="w-5 h-5 text-blue-400" />
          </div>
          <div className="text-sm">
             <p className="text-blue-200 font-bold mb-1">Dica do Especialista</p>
             <p className="text-blue-200/70">
                A <strong>Rota {routes.find(r => r.id === 'route-a')?.name}</strong> oferece uma economia de aproximadamente 
                <span className="text-white font-bold ml-1">
                   {((routes[1].totalCost - routes[0].totalCost)).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </span> em comparação à rota rápida. Se não tiver urgência, priorize o menor custo.
             </p>
          </div>
      </div>

      <div className="flex justify-center pt-6">
         <Button 
            size="lg" 
            onClick={onNext}
            className="bg-cyan-600 hover:bg-cyan-500 text-white px-10 py-6 text-lg rounded-xl shadow-lg shadow-cyan-900/20 font-bold"
         >
            Confirmar Rota e Iniciar Disputa <ArrowRight className="ml-2 w-5 h-5" />
         </Button>
      </div>
    </div>
  );
}
