
import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, TrendingUp, Flame, CheckCircle, Flag } from 'lucide-react';
import { formatCurrency, formatPercentage } from '@/utils/formatters';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const CorridaDasMetasCard = ({ metas = [], isLoading }) => {
  if (isLoading) {
    return <div className="h-64 bg-slate-900/50 rounded-2xl animate-pulse border border-slate-800" />;
  }

  // Calculate stats and sort
  const sortedMetas = [...metas]
    .map(meta => {
       const total = Number(meta.valor_meta) || 1;
       const current = Number(meta.valor_atual) || 0;
       const percentage = Math.min(100, (current / total) * 100);
       return { ...meta, percentage, total, current };
    })
    .sort((a, b) => b.percentage - a.percentage); // Highest first

  const topMetas = sortedMetas.slice(0, 5); // Show top 5
  
  const totalMetas = metas.length;
  const completedMetas = metas.filter(m => m.status === 'completed').length;
  const avgProgress = totalMetas > 0 
    ? metas.reduce((acc, m) => acc + (Math.min(100, (Number(m.valor_atual||0) / Number(m.valor_meta||1)) * 100)), 0) / totalMetas
    : 0;

  const getProgressColor = (pct) => {
    if (pct >= 90) return 'from-emerald-500 to-emerald-300';
    if (pct >= 75) return 'from-emerald-600 to-teal-500';
    if (pct >= 50) return 'from-cyan-600 to-blue-500';
    if (pct >= 25) return 'from-yellow-600 to-amber-500';
    return 'from-slate-600 to-slate-500';
  };

  const getPercentageColor = (pct) => {
    if (pct >= 90) return 'text-emerald-400';
    if (pct >= 50) return 'text-cyan-400';
    return 'text-slate-400';
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl overflow-hidden relative">
      <div className="flex items-center justify-between mb-8 relative z-10">
        <div className="flex items-center gap-3">
           <div className="p-2.5 bg-amber-500/10 rounded-xl border border-amber-500/20 shadow-inner">
             <Trophy className="w-6 h-6 text-amber-400" />
           </div>
           <div>
             <h2 className="text-xl font-bold text-white tracking-tight">Corrida das Metas</h2>
             <p className="text-sm text-slate-400">Quem está liderando seus objetivos?</p>
           </div>
        </div>
        <div className="hidden sm:block">
           <span className="text-xs font-bold px-3 py-1 bg-slate-800 text-slate-300 rounded-full border border-slate-700">
             Top {topMetas.length} de {totalMetas}
           </span>
        </div>
      </div>

      <div className="space-y-6 relative z-10">
        {topMetas.map((meta, index) => (
          <motion.div 
            key={meta.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1, duration: 0.5 }}
            className="group relative"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3 min-w-0">
                 {/* Position Badge */}
                 <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 shadow-lg border",
                    index === 0 ? "bg-gradient-to-br from-amber-400 to-orange-500 border-amber-300 text-white" :
                    index === 1 ? "bg-gradient-to-br from-slate-300 to-slate-400 border-slate-200 text-slate-800" :
                    index === 2 ? "bg-gradient-to-br from-orange-700 to-amber-800 border-orange-600 text-orange-100" :
                    "bg-slate-800 border-slate-700 text-slate-400"
                 )}>
                    {index + 1}º
                 </div>

                 {/* Title & Leader Badge */}
                 <div className="min-w-0">
                    <div className="flex items-center gap-2">
                       <span className="font-semibold text-white truncate group-hover:text-emerald-300 transition-colors">
                          {meta.titulo}
                       </span>
                       {index === 0 && (
                          <motion.span 
                            animate={{ scale: [1, 1.2, 1] }} 
                            transition={{ repeat: Infinity, duration: 2 }}
                            className="bg-amber-500/20 text-amber-400 text-[10px] px-1.5 py-0.5 rounded border border-amber-500/30 flex items-center gap-1"
                          >
                             <Flame className="w-3 h-3 fill-amber-500" /> Líder
                          </motion.span>
                       )}
                       {meta.percentage >= 90 && meta.percentage < 100 && (
                          <span className="bg-emerald-500/20 text-emerald-400 text-[10px] px-1.5 py-0.5 rounded border border-emerald-500/30 hidden sm:inline-flex">
                             🎯 Quase lá!
                          </span>
                       )}
                    </div>
                    <p className="text-xs text-slate-500 truncate">
                       {formatCurrency(meta.current)} <span className="text-slate-600">de {formatCurrency(meta.total)}</span>
                    </p>
                 </div>
              </div>

              <div className="text-right pl-4">
                 <span className={cn("text-lg font-bold block", getPercentageColor(meta.percentage))}>
                    {formatPercentage(meta.percentage)}
                 </span>
              </div>
            </div>

            {/* Progress Bar Container */}
            <div className="h-3 bg-slate-800/50 rounded-full overflow-hidden shadow-inner border border-slate-700/50 relative group-hover:scale-[1.01] transition-transform duration-300 origin-left">
               {/* Background ticks */}
               <div className="absolute inset-0 flex justify-between px-1">
                  {[25, 50, 75].map(tick => (
                     <div key={tick} className="h-full w-px bg-slate-700/50" style={{ left: `${tick}%` }} />
                  ))}
               </div>
               
               {/* Animated Bar */}
               <motion.div 
                 initial={{ width: 0 }}
                 animate={{ width: `${meta.percentage}%` }}
                 transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 + (index * 0.1) }}
                 className={cn("h-full rounded-full relative shadow-lg bg-gradient-to-r", getProgressColor(meta.percentage))}
               >
                  <div className="absolute inset-0 bg-white/30 animate-[shimmer_2s_infinite]" 
                       style={{ backgroundImage: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.4) 50%, transparent 100%)', transform: 'skewX(-20deg)' }} />
                  
                  {/* Flag at the end */}
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 bg-white w-1 h-4 rounded-full shadow-sm" />
               </motion.div>
            </div>
          </motion.div>
        ))}
        
        {topMetas.length === 0 && (
           <div className="text-center py-10 text-slate-500">
              <Flag className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>Nenhuma meta ativa para competir.</p>
           </div>
        )}
      </div>

      {/* Footer Stats */}
      <div className="mt-8 pt-6 border-t border-slate-800 grid grid-cols-3 gap-4 text-center relative z-10">
         <div>
            <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Total</p>
            <p className="text-xl font-bold text-white">{totalMetas}</p>
         </div>
         <div className="border-x border-slate-800">
            <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Média</p>
            <p className="text-xl font-bold text-cyan-400">{formatPercentage(avgProgress)}</p>
         </div>
         <div>
            <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Concluídas</p>
            <div className="flex items-center justify-center gap-1 text-xl font-bold text-emerald-400">
               <CheckCircle className="w-4 h-4" />
               {completedMetas}
            </div>
         </div>
      </div>
      
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />
    </div>
  );
};

export default CorridaDasMetasCard;
