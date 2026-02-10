import React from 'react';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Calendar, DollarSign, PieChart, FileText, AlertCircle, ArrowRight } from 'lucide-react';
import { format, isValid, parseISO, isAfter } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const EVENT_TYPES = {
    'Earnings': { label: 'Resultados', icon: FileText, color: 'text-blue-400', bg: 'bg-blue-400/20' },
    'Dividends': { label: 'Dividendos', icon: DollarSign, color: 'text-green-400', bg: 'bg-green-400/20' },
    'Macro': { label: 'Macroeconomia', icon: PieChart, color: 'text-purple-400', bg: 'bg-purple-400/20' },
    'Expiration': { label: 'Vencimento', icon: AlertCircle, color: 'text-red-400', bg: 'bg-red-400/20' },
    'Other': { label: 'Outro', icon: Calendar, color: 'text-slate-400', bg: 'bg-slate-400/20' }
};

const MapaTimeline = ({ opportunities, onSelectOpportunity }) => {
  
  // Extract catalysts and sort by date
  const events = React.useMemo(() => {
     let allEvents = [];
     
     opportunities.forEach(opp => {
         if (opp.catalyst_date) {
             // Main catalyst
             allEvents.push({
                 id: `${opp.id}-main`,
                 date: opp.catalyst_date,
                 type: 'Other', // You might want to add 'catalyst_type' to DB schema for Phase 3 refinement
                 description: opp.catalyst_description || 'Catalisador Principal',
                 opp: opp
             });
         }
         
         // Array catalysts
         if (Array.isArray(opp.catalysts)) {
             opp.catalysts.forEach((cat, idx) => {
                 if (cat.date) {
                     allEvents.push({
                         id: `${opp.id}-${idx}`,
                         date: cat.date,
                         type: cat.type || 'Other',
                         description: cat.description,
                         opp: opp
                     });
                 }
             });
         }
     });

     // Filter invalid dates and sort
     return allEvents
        .filter(e => isValid(new Date(e.date)))
        .sort((a, b) => new Date(a.date) - new Date(b.date));

  }, [opportunities]);

  if (events.length === 0) {
      return (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-4 p-8 bg-[#16213e] rounded-xl border border-[#0f3460]">
              <Calendar className="w-12 h-12 opacity-20" />
              <p>Nenhum evento ou catalisador encontrado para as oportunidades filtradas.</p>
          </div>
      );
  }

  return (
    <div className="w-full h-full bg-[#16213e] rounded-xl border border-[#0f3460] p-6 flex flex-col">
        <h3 className="text-sm font-bold text-slate-300 mb-6">Linha do Tempo de Catalisadores</h3>
        
        <ScrollArea className="flex-1 w-full whitespace-nowrap rounded-md border border-[#0f3460] bg-[#1a1a2e]/50 p-4">
            <div className="flex gap-8 relative min-w-full pb-6 pt-2 px-2">
                {/* Timeline Line */}
                <div className="absolute top-8 left-0 right-0 h-0.5 bg-[#0f3460] z-0" />
                
                {events.map((event, idx) => {
                    const eventDate = new Date(event.date);
                    const isPast = isAfter(new Date(), eventDate);
                    const config = EVENT_TYPES[event.type] || EVENT_TYPES['Other'];
                    const Icon = config.icon;

                    return (
                        <div key={event.id} className="relative z-10 flex flex-col items-center group w-48 shrink-0">
                            {/* Date Badge */}
                            <div className={cn(
                                "mb-3 px-3 py-1 rounded-full text-xs font-bold border",
                                isPast ? "bg-slate-800 text-slate-500 border-slate-700" : "bg-[#16213e] text-white border-[#e94560]"
                            )}>
                                {format(eventDate, "dd MMM yyyy", { locale: ptBR })}
                            </div>
                            
                            {/* Dot on Line */}
                            <div className={cn(
                                "w-4 h-4 rounded-full border-2 mb-3 transition-all",
                                isPast ? "bg-slate-700 border-slate-600" : "bg-[#e94560] border-white group-hover:scale-125"
                            )} />
                            
                            {/* Card */}
                            <Card 
                                className="w-full bg-[#16213e] border-[#0f3460] p-3 cursor-pointer hover:border-[#e94560] transition-all hover:-translate-y-1 shadow-lg"
                                onClick={() => onSelectOpportunity(event.opp)}
                            >
                                <div className="flex items-center gap-2 mb-2">
                                    <div className={cn("p-1.5 rounded", config.bg)}>
                                        <Icon className={cn("w-3 h-3", config.color)} />
                                    </div>
                                    <span className={cn("text-[10px] font-bold uppercase", config.color)}>{config.label}</span>
                                </div>
                                <h4 className="text-sm font-bold text-white truncate mb-1">{event.opp.ticker}</h4>
                                <p className="text-xs text-slate-400 line-clamp-2 whitespace-normal h-8">{event.description}</p>
                                
                                <div className="mt-2 pt-2 border-t border-white/5 flex justify-between items-center">
                                    <span className="text-[10px] text-slate-500">{event.opp.house}</span>
                                    <ArrowRight className="w-3 h-3 text-[#e94560]" />
                                </div>
                            </Card>
                        </div>
                    );
                })}
            </div>
            <ScrollBar orientation="horizontal" />
        </ScrollArea>
    </div>
  );
};

export default MapaTimeline;