
import React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { metasUtils } from '@/utils/metasUtils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Target, Calendar, TrendingUp, History, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function MetaTimelineDrawer({ meta, open, onClose }) {
  if (!meta) return null;

  const progress = metasUtils.calculateProgress(meta.valor_atual, meta.valor_meta);
  
  // Mock history data (since backend might not have it yet)
  const history = [
    { date: 'Hoje', action: 'Visualização', value: null },
    { date: new Date(meta.created_at).toLocaleDateString(), action: 'Meta Criada', value: 0 },
  ];

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-md bg-slate-950 border-l border-slate-800 text-slate-200">
        <SheetHeader className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
               <Target className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <SheetTitle className="text-xl font-bold text-white">{meta.titulo}</SheetTitle>
              <SheetDescription className="text-slate-500">{meta.categoria}</SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-150px)] pr-4">
           {/* Progress Section */}
           <div className="mb-8 p-5 bg-slate-900/50 rounded-2xl border border-slate-800">
              <div className="flex justify-between items-end mb-4">
                 <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Acumulado</p>
                    <p className="text-3xl font-black text-white">{metasUtils.formatCurrency(meta.valor_atual)}</p>
                 </div>
                 <div className="text-right">
                    <p className="text-xs text-slate-500 mb-1">Alvo</p>
                    <p className="text-sm font-bold text-slate-300">{metasUtils.formatCurrency(meta.valor_meta)}</p>
                 </div>
              </div>
              
              <div className="relative h-3 w-full bg-slate-950 rounded-full overflow-hidden mb-2 border border-slate-800">
                 <div className="absolute h-full bg-emerald-500 rounded-full transition-all duration-1000" style={{ width: `${Math.min(progress, 100)}%` }} />
              </div>
              <div className="text-right text-xs font-bold text-emerald-400">{progress.toFixed(1)}% Concluído</div>
           </div>

           {/* Stats Grid */}
           <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="p-4 bg-slate-900/30 rounded-xl border border-slate-800">
                 <div className="flex items-center gap-2 mb-2 text-slate-500">
                    <Calendar className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase">Prazo</span>
                 </div>
                 <p className="text-lg font-bold text-white">{meta.prazo_meses} Meses</p>
              </div>
              <div className="p-4 bg-slate-900/30 rounded-xl border border-slate-800">
                 <div className="flex items-center gap-2 mb-2 text-slate-500">
                    <TrendingUp className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase">Mensal</span>
                 </div>
                 <p className="text-lg font-bold text-white">
                    {metasUtils.formatCurrency((meta.valor_meta - meta.valor_atual) / (meta.prazo_meses || 12))}
                 </p>
              </div>
           </div>

           {/* History Timeline */}
           <div>
              <h4 className="flex items-center gap-2 text-sm font-bold text-slate-400 mb-4 uppercase tracking-wider">
                 <History className="w-4 h-4" /> Histórico
              </h4>
              <div className="space-y-4 pl-2">
                 {history.map((item, i) => (
                    <div key={i} className="relative pl-6 pb-4 border-l border-slate-800 last:border-0">
                       <div className="absolute -left-[5px] top-0 w-2.5 h-2.5 rounded-full bg-slate-700 border-2 border-slate-950" />
                       <div className="flex justify-between items-start">
                          <div>
                             <p className="text-sm font-bold text-slate-300">{item.action}</p>
                             <p className="text-xs text-slate-500">{item.date}</p>
                          </div>
                          {item.value !== null && (
                             <span className="text-xs font-mono text-emerald-400">
                                {metasUtils.formatCurrency(item.value)}
                             </span>
                          )}
                       </div>
                    </div>
                 ))}
              </div>
           </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
