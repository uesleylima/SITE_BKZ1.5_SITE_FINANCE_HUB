import React from 'react';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const SECTORS = ['Tecnologia', 'Financeiro', 'Consumo', 'Energia', 'Materiais', 'Saúde', 'Imobiliário', 'Utilidade Pública', 'Industrial'];
const HOUSES = ['Itaú', 'Bradesco', 'BTG', 'XP', 'Safra', 'Genial', 'C6', 'Nubank', 'Caixa'];

const MapaHeatmap = ({ opportunities, onSelectOpportunity }) => {
  
  // Create Matrix
  const matrix = React.useMemo(() => {
    const data = {};
    
    // Initialize
    SECTORS.forEach(sector => {
        data[sector] = {};
        HOUSES.forEach(house => {
            data[sector][house] = { count: 0, scoreSum: 0, opps: [] };
        });
    });

    // Populate
    opportunities.forEach(opp => {
        const s = opp.sector || 'Outros'; // Handle unexpected sectors gracefully if needed, or stick to predefined
        const h = opp.house;
        
        if (data[s] && data[s][h]) {
            data[s][h].count += 1;
            data[s][h].scoreSum += parseFloat(opp.bkz_score || 0);
            data[s][h].opps.push(opp);
        }
    });

    return data;
  }, [opportunities]);

  const getCellColor = (count, avgScore) => {
     if (count === 0) return 'bg-[#1a1a2e]'; // Empty
     
     // Color logic: Intensity by count, Hue by Score?
     // Let's do: Green for high score, Red for low score. Opacity by count.
     // Simplified: Color by Score.
     
     if (avgScore >= 7) return `bg-[#2ecc71]`; // Green
     if (avgScore >= 5) return `bg-[#f39c12]`; // Orange
     return `bg-[#e74c3c]`; // Red
  };

  const getOpacity = (count) => {
      if (count === 0) return 1;
      // Max expected count per cell maybe 5?
      const opacity = Math.min(0.3 + (count * 0.15), 1); 
      return opacity;
  };

  return (
    <div className="w-full h-full bg-[#16213e] rounded-xl border border-[#0f3460] p-4 flex flex-col">
       <div className="flex justify-between items-center mb-4 px-2">
           <h3 className="text-sm font-bold text-slate-300">Concentração de Oportunidades (Setor x Casa)</h3>
           <div className="flex gap-4 text-xs">
               <div className="flex items-center gap-1"><span className="w-3 h-3 bg-[#2ecc71] rounded"></span> Score Alto</div>
               <div className="flex items-center gap-1"><span className="w-3 h-3 bg-[#f39c12] rounded"></span> Score Médio</div>
               <div className="flex items-center gap-1"><span className="w-3 h-3 bg-[#e74c3c] rounded"></span> Score Baixo</div>
           </div>
       </div>

       <ScrollArea className="flex-1 w-full">
           <div className="min-w-[800px] pb-4">
               {/* Header Row */}
               <div className="flex mb-1">
                   <div className="w-32 shrink-0"></div> {/* Corner */}
                   {HOUSES.map(house => (
                       <div key={house} className="flex-1 text-center text-xs font-bold text-slate-400 px-1 truncate" title={house}>
                           {house}
                       </div>
                   ))}
               </div>

               {/* Matrix Rows */}
               {SECTORS.map(sector => (
                   <div key={sector} className="flex mb-1 h-12">
                       <div className="w-32 shrink-0 flex items-center justify-end pr-3 text-xs font-medium text-slate-400 truncate" title={sector}>
                           {sector}
                       </div>
                       {HOUSES.map(house => {
                           const cell = matrix[sector]?.[house] || { count: 0, scoreSum: 0, opps: [] };
                           const avgScore = cell.count > 0 ? (cell.scoreSum / cell.count).toFixed(1) : 0;
                           
                           return (
                               <TooltipProvider key={`${sector}-${house}`}>
                                   <Tooltip delayDuration={0}>
                                       <TooltipTrigger asChild>
                                           <div 
                                              className={cn(
                                                  "flex-1 mx-0.5 rounded flex flex-col items-center justify-center cursor-pointer transition-all hover:scale-105 hover:z-10 border border-transparent hover:border-white/50",
                                                  getCellColor(cell.count, avgScore)
                                              )}
                                              style={{ opacity: cell.count > 0 ? getOpacity(cell.count) : 1 }}
                                              onClick={() => {
                                                  if (cell.count > 0) {
                                                      // Just pick the first one for demo, ideally opens a filtered list modal
                                                      onSelectOpportunity(cell.opps[0]); 
                                                  }
                                              }}
                                           >
                                              {cell.count > 0 && (
                                                  <>
                                                      <span className="text-white font-bold text-sm shadow-black drop-shadow-md">{cell.count}</span>
                                                      <span className="text-[9px] text-white/90 font-mono">{avgScore}</span>
                                                  </>
                                              )}
                                           </div>
                                       </TooltipTrigger>
                                       {cell.count > 0 && (
                                           <TooltipContent side="top" className="bg-[#1a1a2e] border-[#0f3460] text-white p-3">
                                               <p className="font-bold text-[#e94560] mb-1">{sector} • {house}</p>
                                               <p className="text-xs mb-2">{cell.count} oportunidades | Score Médio: {avgScore}</p>
                                               <div className="space-y-1 border-t border-white/10 pt-2">
                                                   {cell.opps.slice(0, 3).map(o => (
                                                       <div key={o.id} className="text-xs flex justify-between gap-4">
                                                           <span>{o.ticker}</span>
                                                           <span className="text-[#2ecc71]">{o.bkz_score}</span>
                                                       </div>
                                                   ))}
                                                   {cell.count > 3 && <div className="text-xs text-slate-400 italic">e mais {cell.count - 3}...</div>}
                                               </div>
                                           </TooltipContent>
                                       )}
                                   </Tooltip>
                               </TooltipProvider>
                           );
                       })}
                   </div>
               ))}
           </div>
       </ScrollArea>
    </div>
  );
};

export default MapaHeatmap;