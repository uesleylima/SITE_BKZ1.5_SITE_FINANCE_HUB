import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Flame } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const AcoesRepetidas = ({ acoes }) => {
  if (!acoes || acoes.length === 0) return null;

  const getHeatColor = (count) => {
    if (count >= 5) return "bg-red-500 hover:bg-red-600";
    if (count >= 3) return "bg-orange-500 hover:bg-orange-600";
    return "bg-emerald-500 hover:bg-emerald-600";
  };

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-sm mt-8">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Flame className="w-5 h-5 text-orange-500" />
          Ativos "Quentes" (Mais Recomendados)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          <TooltipProvider>
            {acoes.map((acao) => (
              <Tooltip key={acao.ticker}>
                <TooltipTrigger asChild>
                  <div 
                    className={`${getHeatColor(acao.count)} text-white px-3 py-1.5 rounded-lg cursor-help transition-all transform hover:scale-105 flex items-center gap-2`}
                  >
                    <span className="font-bold">{acao.ticker}</span>
                    <span className="bg-white/20 px-1.5 rounded text-xs font-semibold">{acao.count}x</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent className="bg-slate-900 text-white border-slate-800">
                  <p className="font-semibold mb-1">{acao.nome}</p>
                  <p className="text-xs text-slate-300 mb-2">Recomendado em {acao.count} carteiras:</p>
                  <ul className="list-disc pl-4 text-xs space-y-1">
                    {acao.carteiras.map((c, idx) => (
                      <li key={idx}>{c.nome} ({c.provedora})</li>
                    ))}
                  </ul>
                </TooltipContent>
              </Tooltip>
            ))}
          </TooltipProvider>
        </div>
        <p className="text-xs text-slate-500 mt-4">
          * Ativos que aparecem em múltiplas carteiras simultaneamente indicam forte consenso de mercado.
        </p>
      </CardContent>
    </Card>
  );
};

export default AcoesRepetidas;