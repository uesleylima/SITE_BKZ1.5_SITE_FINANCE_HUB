import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { getHouseColor } from '@/utils/chartHelpers';
import { cn } from '@/lib/utils';
import { ArrowUp, ArrowDown, Minus } from 'lucide-react';

const ComparisonModal = ({ opportunity, similarOpportunities, open, onClose }) => {
  if (!opportunity) return null;

  // Filter out the current opportunity from similar list if present
  const comparisons = (similarOpportunities || []).filter(o => o.id !== opportunity.id).slice(0, 3);

  const renderMetricDiff = (val1, val2, inverse = false) => {
    const diff = val1 - val2;
    if (diff === 0) return <Minus className="w-3 h-3 text-slate-500" />;
    
    const isPositive = diff > 0;
    const isGood = inverse ? !isPositive : isPositive;
    
    return (
      <div className={cn("flex items-center text-xs", isGood ? "text-green-500" : "text-red-500")}>
        {isPositive ? <ArrowUp className="w-3 h-3 mr-1" /> : <ArrowDown className="w-3 h-3 mr-1" />}
        {Math.abs(diff).toFixed(1)}
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl bg-[#1a1a2e] border-[#0f3460] text-white">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Comparação de Oportunidades</DialogTitle>
          <DialogDescription className="text-slate-400">
            Comparando {opportunity.ticker} com alternativas similares.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="w-full whitespace-nowrap pb-4">
          <div className="flex gap-4">
             {/* Main Opportunity Column */}
             <div className="w-64 shrink-0 border-2 border-[#e94560] rounded-xl bg-[#16213e] overflow-hidden relative">
                <div className="absolute top-0 left-0 w-full bg-[#e94560] text-white text-[10px] font-bold text-center py-0.5">SELECIONADO</div>
                <div className="p-4 pt-6 space-y-4">
                   <div>
                      <h3 className="text-2xl font-black">{opportunity.ticker}</h3>
                      <p className="text-xs text-slate-400 truncate">{opportunity.name}</p>
                      <Badge className="mt-2 bg-[#e94560]">{opportunity.house}</Badge>
                   </div>
                   
                   <div className="space-y-3">
                      <div className="flex justify-between items-center border-b border-white/5 pb-2">
                         <span className="text-sm text-slate-400">Retorno Esp.</span>
                         <span className="font-bold text-green-400 text-lg">+{opportunity.expected_return}%</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-white/5 pb-2">
                         <span className="text-sm text-slate-400">Risco</span>
                         <span className="font-bold text-orange-400">{opportunity.risk}/100</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-white/5 pb-2">
                         <span className="text-sm text-slate-400">Score BKZ</span>
                         <span className="font-bold text-white bg-[#e94560] px-2 rounded">{opportunity.bkz_score}</span>
                      </div>
                      <div className="flex justify-between items-center">
                         <span className="text-sm text-slate-400">Liquidez</span>
                         <span className="font-bold text-blue-400">{opportunity.liquidity}/100</span>
                      </div>
                   </div>
                </div>
             </div>

             {/* Comparisons */}
             {comparisons.length > 0 ? comparisons.map(comp => (
                <div key={comp.id} className="w-64 shrink-0 border border-[#0f3460] rounded-xl bg-[#1a1a2e] hover:bg-[#16213e] transition-colors overflow-hidden">
                   <div className="p-4 pt-6 space-y-4">
                      <div>
                         <h3 className="text-xl font-bold">{comp.ticker}</h3>
                         <p className="text-xs text-slate-400 truncate">{comp.name}</p>
                         <Badge 
                           className="mt-2 text-white border-0" 
                           style={{ backgroundColor: getHouseColor(comp.house) }}
                         >
                           {comp.house}
                         </Badge>
                      </div>
                      
                      <div className="space-y-3">
                         <div className="flex justify-between items-center border-b border-white/5 pb-2">
                            <span className="text-sm text-slate-400">Retorno</span>
                            <div className="text-right">
                               <span className="font-bold text-green-400 block">+{comp.expected_return}%</span>
                               {renderMetricDiff(comp.expected_return, opportunity.expected_return)}
                            </div>
                         </div>
                         <div className="flex justify-between items-center border-b border-white/5 pb-2">
                            <span className="text-sm text-slate-400">Risco</span>
                            <div className="text-right">
                               <span className="font-bold text-orange-400 block">{comp.risk}</span>
                               {renderMetricDiff(comp.risk, opportunity.risk, true)}
                            </div>
                         </div>
                         <div className="flex justify-between items-center border-b border-white/5 pb-2">
                            <span className="text-sm text-slate-400">Score BKZ</span>
                            <div className="text-right">
                               <span className="font-bold text-white block">{comp.bkz_score}</span>
                               {renderMetricDiff(comp.bkz_score, opportunity.bkz_score)}
                            </div>
                         </div>
                         <div className="flex justify-between items-center">
                            <span className="text-sm text-slate-400">Liquidez</span>
                            <div className="text-right">
                               <span className="font-bold text-blue-400 block">{comp.liquidity}</span>
                               {renderMetricDiff(comp.liquidity, opportunity.liquidity)}
                            </div>
                         </div>
                      </div>
                   </div>
                </div>
             )) : (
                <div className="flex items-center justify-center w-full h-full text-slate-500 p-8">
                   Nenhuma oportunidade similar encontrada para comparação.
                </div>
             )}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default ComparisonModal;