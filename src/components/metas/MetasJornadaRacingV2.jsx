
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Flag, Target, ArrowUpRight } from 'lucide-react';
import { metasUtils } from '@/utils/metasUtils';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export default function MetasJornadaRacingV2({ metas = [], isLoading }) {
  if (isLoading) {
    return (
      <div className="w-full bg-slate-900/40 p-6 rounded-2xl border border-slate-800 animate-pulse">
        <div className="h-6 w-48 bg-slate-800 rounded mb-6" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-4 mb-4">
            <div className="w-8 h-8 rounded-full bg-slate-800" />
            <div className="flex-1 h-12 bg-slate-800/50 rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  const activeMetas = metas.filter(m => m.status !== 'completed');
  const sortedMetas = [...activeMetas].sort((a, b) => {
    const progA = metasUtils.calculateProgress(a.valor_atual, a.valor_meta);
    const progB = metasUtils.calculateProgress(b.valor_atual, b.valor_meta);
    return progB - progA;
  }).slice(0, 6); // Top 6

  if (sortedMetas.length === 0) return null;

  return (
    <div className="w-full bg-gradient-to-br from-slate-900/80 to-slate-950/80 backdrop-blur-xl p-6 rounded-2xl border border-slate-800/60 shadow-xl overflow-hidden relative">
      {/* Background Ambience */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[100px] -z-10" />
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-blue-500/5 rounded-full blur-[80px] -z-10" />

      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Flag className="w-5 h-5 text-emerald-500" />
            Corrida das Metas
          </h3>
          <p className="text-sm text-slate-400 mt-1">Quem está liderando sua liberdade financeira?</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-950/50 border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
           <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
           <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Ao Vivo</span>
        </div>
      </div>

      <div className="space-y-7">
        <AnimatePresence>
          {sortedMetas.map((meta, index) => {
            const progress = metasUtils.calculateProgress(meta.valor_atual, meta.valor_meta);
            const isLeader = index === 0;
            const Icon = metasUtils.getIconComponent(meta.icone);

            return (
              <motion.div 
                key={meta.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative group"
              >
                {/* Header Info */}
                <div className="flex items-end justify-between text-xs mb-2 px-1">
                  <div className="flex items-center gap-3">
                     <div className={cn(
                       "flex items-center justify-center w-6 h-6 rounded text-[10px] font-bold border shadow-sm transition-all duration-300",
                       isLeader 
                         ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/50 shadow-yellow-500/20 scale-110" 
                         : "bg-slate-800 text-slate-400 border-slate-700"
                     )}>
                       {isLeader ? <Trophy className="w-3.5 h-3.5 animate-pulse" /> : index + 1}
                     </div>
                     <span className={cn(
                       "font-semibold truncate max-w-[150px] sm:max-w-xs transition-colors text-sm",
                       isLeader ? "text-yellow-100" : "text-slate-300 group-hover:text-white"
                     )}>
                       {meta.titulo}
                     </span>
                  </div>
                  <div className="flex items-center gap-3">
                     <span className="text-slate-500 font-mono text-[10px] hidden sm:inline-block bg-slate-900/50 px-2 py-0.5 rounded border border-slate-800">
                       {metasUtils.formatCurrency(meta.valor_atual)}
                     </span>
                     <span className={cn(
                       "font-bold text-sm tabular-nums", 
                       isLeader ? "text-yellow-400 drop-shadow-sm" : "text-emerald-400"
                     )}>
                       {progress.toFixed(1)}%
                     </span>
                  </div>
                </div>

                {/* Progress Bar Container */}
                <div className="h-3 w-full bg-slate-900/80 rounded-full overflow-hidden relative border border-slate-800/50 shadow-inner">
                  {/* Grid Lines */}
                  <div className="absolute inset-0 w-full h-full opacity-10 pointer-events-none" 
                       style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 19px, #fff 20px)' }}>
                  </div>

                  {/* Animated Bar */}
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
                    className={cn(
                      "h-full rounded-full relative shadow-lg overflow-hidden group-hover:brightness-110 transition-all",
                      isLeader ? "bg-gradient-to-r from-yellow-600 via-amber-500 to-yellow-300 shadow-yellow-500/30" :
                      "bg-gradient-to-r from-emerald-600 via-teal-500 to-cyan-400 shadow-emerald-500/30"
                    )}
                  >
                    <div className="absolute inset-0 bg-white/30 animate-[shimmer_2s_infinite]" 
                         style={{ 
                           backgroundImage: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.4) 50%, rgba(255,255,255,0) 100%)', 
                           transform: 'skewX(-20deg)' 
                         }} 
                    />
                  </motion.div>
                </div>
                
                {/* Floating Icon Marker */}
                <motion.div 
                   className="absolute top-[28px] z-10 pointer-events-none sm:pointer-events-auto"
                   initial={{ left: 0 }}
                   animate={{ left: `${progress}%` }}
                   transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
                   style={{ marginLeft: '-12px' }} 
                >
                   <TooltipProvider>
                      <Tooltip delayDuration={0}>
                        <TooltipTrigger asChild>
                          <div className={cn(
                            "w-6 h-6 rounded-full border-2 shadow-lg flex items-center justify-center transform transition-transform hover:scale-125 cursor-pointer bg-slate-900",
                            isLeader 
                              ? "border-yellow-500 text-yellow-500 shadow-yellow-500/20" 
                              : "border-emerald-500 text-emerald-500 shadow-emerald-500/20"
                          )}>
                             <Icon className="w-3 h-3" />
                          </div>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="bg-slate-950 border-slate-800 text-slate-200 shadow-xl p-2">
                          <p className="font-bold text-xs">{meta.titulo}</p>
                          <p className="text-[10px] text-slate-400">
                             Faltam: <span className="text-white font-mono">{metasUtils.formatCurrency(meta.valor_meta - meta.valor_atual)}</span>
                          </p>
                        </TooltipContent>
                      </Tooltip>
                   </TooltipProvider>
                </motion.div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      
      {activeMetas.length > 6 && (
        <div className="mt-8 pt-4 border-t border-slate-800/50 text-center">
           <button className="text-xs font-medium text-slate-400 hover:text-white transition-colors flex items-center justify-center gap-1.5 mx-auto group bg-slate-900/50 px-4 py-1.5 rounded-full border border-slate-800 hover:border-slate-700">
             Ver mais {activeMetas.length - 6} metas
             <ArrowUpRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
           </button>
        </div>
      )}
    </div>
  );
}
