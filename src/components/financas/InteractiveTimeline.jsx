
import React from 'react';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatBRL } from '@/utils/currency';

export default function InteractiveTimeline({ history, onMonthSelect, selectedMonth }) {
  // Mock data generation if history is empty
  const months = history?.length > 0 ? history : Array.from({ length: 12 }, (_, i) => ({
     date: new Date(2025, i, 1),
     balance: Math.random() * 5000,
     mood: ['😊', '😐', '🚀', '🔥', '🤔'][Math.floor(Math.random() * 5)]
  }));

  return (
    <div className="relative group">
       <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-slate-900 to-transparent z-10 pointer-events-none" />
       <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-slate-900 to-transparent z-10 pointer-events-none" />
       
       <ScrollArea className="w-full whitespace-nowrap rounded-xl border border-white/5 bg-slate-900/30">
          <div className="flex p-4 gap-4">
             {months.map((item, idx) => {
                const isSelected = selectedMonth?.getMonth() === item.date.getMonth();
                
                return (
                   <button
                     key={idx}
                     onClick={() => onMonthSelect && onMonthSelect(item.date)}
                     className={cn(
                        "flex flex-col items-center justify-between p-3 w-28 h-28 rounded-xl border transition-all duration-300",
                        isSelected 
                          ? "bg-blue-600/20 border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.2)] scale-105" 
                          : "bg-slate-800/30 border-white/5 hover:bg-slate-800/80 hover:border-white/20"
                     )}
                   >
                      <span className="text-2xl filter drop-shadow-md">{item.mood}</span>
                      <div className="flex items-center gap-0.5 h-8 items-end">
                         {/* Simple Sparkline */}
                         {[...Array(5)].map((_, i) => (
                            <div 
                              key={i} 
                              className={cn(
                                 "w-1.5 rounded-t-sm", 
                                 isSelected ? "bg-blue-400" : "bg-slate-600"
                              )}
                              style={{ height: `${Math.random() * 100}%` }} 
                            />
                         ))}
                      </div>
                      <div className="text-center">
                         <p className="text-[10px] text-slate-400 font-bold uppercase">
                            {item.date.toLocaleDateString('pt-BR', { month: 'short' })}
                         </p>
                         <p className={cn("text-xs font-bold", isSelected ? "text-white" : "text-slate-300")}>
                            {formatBRL(item.balance)}
                         </p>
                      </div>
                   </button>
                );
             })}
          </div>
          <ScrollBar orientation="horizontal" className="bg-slate-800" />
       </ScrollArea>
    </div>
  );
}
