
import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Flag, Target } from 'lucide-react';
import { metasUtils } from '@/utils/metasUtils';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const MetasJornadaRacing = ({ metas, isLoading }) => {
  if (isLoading) {
    return (
      <div className="space-y-4 w-full bg-slate-900/40 p-6 rounded-2xl border border-slate-800">
        <div className="h-6 w-48 bg-slate-800 rounded animate-pulse mb-6" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-4">
             <div className="w-8 h-8 rounded-full bg-slate-800 animate-pulse" />
             <div className="flex-1 h-12 bg-slate-800/50 rounded-xl animate-pulse" />
          </div>
        ))}
      </div>
    );
  }

  if (!metas || metas.length === 0) return null;

  // Filter out completed and take top 6 by progress
  const activeMetas = metas.filter(m => m.status !== 'completed');
  const sortedMetas = [...activeMetas].sort((a, b) => {
    const progA = metasUtils.calculateProgress(a.valor_atual, a.valor_meta);
    const progB = metasUtils.calculateProgress(b.valor_atual, b.valor_meta);
    return progB - progA;
  }).slice(0, 6);

  if (sortedMetas.length === 0) return null;

  return (
    <div className="w-full bg-gradient-to-br from-slate-800/40 to-slate-900/40 backdrop-blur-sm p-6 rounded-2xl border border-slate-700/50 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />
      
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Flag className="w-5 h-5 text-emerald-500" />
            Corrida das Metas
          </h3>
          <p className="text-sm text-slate-400 mt-1">Acompanhe quem está liderando sua jornada financeira</p>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-950/30 border border-emerald-500/20">
           <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
           <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Ao Vivo</span>
        </div>
      </div>

      <div className="space-y-6">
        {sortedMetas.map((meta, index) => {
          const progress = metasUtils.calculateProgress(meta.valor_atual, meta.valor_meta);
          const Icon = metasUtils.getIconComponent(meta.icone);
          const isLeader = index === 0;
          
          return (
            <div key={meta.id} className="relative group">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-2 px-1">
                <div className="flex items-center gap-3">
                   <div className={cn(
                     "flex items-center justify-center w-6 h-6 rounded-lg text-[10px] font-bold border shadow-sm transition-transform group-hover:scale-110",
                     isLeader 
                       ? "bg-gradient-to-br from-yellow-400 to-yellow-600 text-yellow-950 border-yellow-300 shadow-yellow-500/20" 
                       : "bg-slate-800 text-slate-400 border-slate-700"
                   )}>
                     {isLeader ? <Trophy className="w-3.5 h-3.5" /> : index + 1}
                   </div>
                   <span className={cn(
                     "font-semibold truncate max-w-[150px] sm:max-w-xs transition-colors",
                     isLeader ? "text-yellow-400" : "text-slate-300 group-hover:text-white"
                   )}>
                     {meta.titulo}
                   </span>
                </div>
                <div className="flex items-center gap-2">
                   <span className="text-slate-500 text-[10px] hidden sm:inline-block">
                     {metasUtils.formatCurrency(meta.valor_atual)}
                   </span>
                   <span className={cn("font-bold", isLeader ? "text-yellow-400" : "text-emerald-400")}>
                     {progress.toFixed(1)}%
                   </span>
                </div>
              </div>

              <div className="h-2.5 w-full bg-slate-900 rounded-full overflow-hidden relative border border-slate-800/50 shadow-inner">
                {/* Track lines */}
                <div className="absolute inset-0 w-full h-full opacity-10" 
                     style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 19px, #fff 20px)' }}>
                </div>

                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 1.5, ease: "easeOut", delay: index * 0.1 }}
                  className={cn(
                    "h-full rounded-full relative shadow-lg overflow-hidden",
                    isLeader ? "bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-300 shadow-yellow-500/20" :
                    "bg-gradient-to-r from-emerald-600 via-emerald-500 to-cyan-400 shadow-emerald-500/20"
                  )}
                >
                  {/* Glare effect */}
                  <div className="absolute top-0 left-0 right-0 h-[1px] bg-white/40" />
                  <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite]" style={{ backgroundImage: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.3) 50%, rgba(255,255,255,0) 100%)', transform: 'skewX(-20deg)' }} />
                </motion.div>
              </div>
              
              {/* Floating Tooltip/Icon */}
              <motion.div 
                 className="absolute top-7 z-10 pointer-events-none sm:pointer-events-auto"
                 initial={{ left: 0 }}
                 animate={{ left: `${progress}%` }}
                 transition={{ duration: 1.5, ease: "easeOut", delay: index * 0.1 }}
                 style={{ marginLeft: '-14px', marginTop: '2px' }} 
              >
                 <TooltipProvider>
                    <Tooltip delayDuration={0}>
                      <TooltipTrigger asChild>
                        <div className={cn(
                          "w-7 h-7 rounded-full border-2 shadow-lg flex items-center justify-center transform transition-transform hover:scale-110 cursor-pointer",
                          isLeader 
                            ? "bg-slate-900 border-yellow-500 text-yellow-500 shadow-yellow-500/10" 
                            : "bg-slate-900 border-emerald-500 text-emerald-500 shadow-emerald-500/10"
                        )}>
                           <Icon className="w-3.5 h-3.5" />
                        </div>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="bg-slate-900 text-white border-slate-800 shadow-xl">
                        <div className="text-center">
                          <p className="font-bold text-xs mb-1">{meta.titulo}</p>
                          <p className="text-[10px] text-slate-400">
                             Faltam: <span className="text-white">{metasUtils.formatCurrency(meta.valor_meta - meta.valor_atual)}</span>
                          </p>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                 </TooltipProvider>
              </motion.div>
            </div>
          );
        })}
      </div>
      
      {activeMetas.length > 6 && (
        <div className="mt-8 pt-4 border-t border-slate-700/50 text-center">
           <button className="text-xs text-slate-400 hover:text-white transition-colors flex items-center justify-center gap-1 mx-auto group">
             Ver mais {activeMetas.length - 6} metas
             <Target className="w-3 h-3 transition-transform group-hover:scale-110" />
           </button>
        </div>
      )}
    </div>
  );
};

export default MetasJornadaRacing;
