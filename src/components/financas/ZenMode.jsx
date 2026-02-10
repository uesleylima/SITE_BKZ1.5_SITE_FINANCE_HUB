
import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Wind, TrendingUp, TrendingDown, Target, Wallet, PiggyBank } from 'lucide-react';
import { formatBRL } from '@/utils/currency';
import { cn } from '@/lib/utils';

export default function ZenMode({ isActive, onClose, data, type = 'finance', title = 'Modo Foco' }) {
  // Lock body scroll when active
  useEffect(() => {
    if (isActive) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isActive]);

  if (!isActive || !data) return null;

  // Configuration based on type (finance vs meta)
  const config = type === 'meta' ? {
    left: { label: 'Meta Alvo', value: data.valor_meta, icon: Target, color: 'text-purple-400', subColor: 'text-purple-500/60' },
    center: { label: 'Acumulado', value: data.valor_atual, icon: Wallet, color: 'text-emerald-400', subColor: 'text-emerald-300' },
    right: { label: 'Faltam', value: Math.max(0, data.valor_meta - data.valor_atual), icon: PiggyBank, color: 'text-blue-400', subColor: 'text-blue-500/60' },
    centerBadge: data.valor_atual >= data.valor_meta ? { text: 'Meta Atingida!', icon: TrendingUp, color: 'emerald' } : { text: `${((data.valor_atual/data.valor_meta)*100).toFixed(0)}% Concluído`, icon: TrendingUp, color: 'blue' }
  } : {
    left: { label: 'Entradas', value: data.receitas, icon: TrendingUp, color: 'text-emerald-400', subColor: 'text-emerald-500/60' },
    center: { label: 'Resultado', value: data.caixa, icon: Wallet, color: data.caixa >= 0 ? 'text-white' : 'text-white', subColor: data.caixa >= 0 ? 'text-blue-300' : 'text-rose-300' },
    right: { label: 'Saídas', value: data.despesas, icon: TrendingDown, color: 'text-rose-400', subColor: 'text-rose-500/60' },
    centerBadge: { text: data.caixa >= 0 ? "Saldo Positivo" : "Saldo Negativo", icon: data.caixa >= 0 ? TrendingUp : TrendingDown, color: data.caixa >= 0 ? 'blue' : 'rose' }
  };

  const isPositive = type === 'meta' ? true : data.caixa >= 0;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-[#0f1729] flex flex-col items-center justify-center p-4 sm:p-6 overflow-y-auto"
      >
         <button 
           onClick={onClose}
           className="fixed top-6 right-6 z-[110] p-3 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors backdrop-blur-sm border border-white/5"
         >
           <X size={24} />
         </button>

         <motion.div 
           initial={{ scale: 0.95, opacity: 0 }}
           animate={{ scale: 1, opacity: 1 }}
           transition={{ delay: 0.1, duration: 0.5 }}
           className="w-full max-w-7xl mx-auto flex flex-col items-center justify-center min-h-[85vh] py-12"
         >
            <div className="flex flex-col items-center mb-12 sm:mb-16">
               <motion.div 
                 animate={{ 
                   scale: [1, 1.1, 1],
                   opacity: [0.5, 1, 0.5] 
                 }}
                 transition={{ 
                   duration: 4, 
                   repeat: Infinity,
                   ease: "easeInOut" 
                 }}
                 className="mb-6 p-4 bg-purple-500/5 rounded-full border border-purple-500/10"
               >
                  <Wind className="w-12 h-12 text-purple-500/50" />
               </motion.div>
               <h2 className="text-xl sm:text-2xl font-light text-slate-400 tracking-[0.3em] uppercase text-center">{title}</h2>
               {type === 'meta' && <h3 className="mt-2 text-3xl font-bold text-white">{data.titulo}</h3>}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-8 w-full items-center justify-items-center">
               
               {/* Left Column */}
               <div className="space-y-4 text-center order-2 lg:order-1 w-full max-w-xs lg:max-w-none">
                  <p className={cn("text-xs sm:text-sm font-bold uppercase tracking-[0.3em]", config.left.subColor)}>{config.left.label}</p>
                  <p className={cn("text-3xl sm:text-4xl lg:text-5xl font-extralight tracking-tight break-words", config.left.color)}>
                    {formatBRL(config.left.value)}
                  </p>
               </div>
               
               {/* Center Column - Featured */}
               <div className={cn(
                 "order-1 lg:order-2 w-full max-w-lg relative group",
                 "rounded-[2rem] border backdrop-blur-md transition-all duration-500",
                 "flex flex-col items-center justify-center py-10 px-6 sm:px-10",
                 isPositive 
                   ? "bg-slate-800/50 border-slate-700/50 shadow-[0_0_50px_-10px_rgba(59,130,246,0.1)]" 
                   : "bg-rose-950/20 border-rose-500/20 shadow-[0_0_50px_-10px_rgba(244,63,94,0.1)]"
               )}>
                  <p className={cn(
                    "text-xs font-bold uppercase tracking-[0.4em] mb-4 opacity-70",
                    config.center.subColor
                  )}>
                    {config.center.label}
                  </p>
                  
                  <p className={cn(
                    "text-5xl sm:text-6xl lg:text-7xl font-light tracking-tighter break-words text-center w-full leading-none",
                    config.center.color,
                    isPositive ? "drop-shadow-[0_0_15px_rgba(59,130,246,0.3)]" : "drop-shadow-[0_0_15px_rgba(244,63,94,0.3)]"
                  )}>
                    {formatBRL(config.center.value)}
                  </p>

                  <div className={cn(
                    "flex items-center gap-2 px-4 py-1.5 rounded-full mt-6 border transition-all duration-300",
                    config.centerBadge.color === 'emerald' ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300" :
                    config.centerBadge.color === 'blue' ? "bg-blue-500/10 border-blue-500/20 text-blue-300" :
                    "bg-rose-500/10 border-rose-500/20 text-rose-300"
                  )}>
                    <config.centerBadge.icon size={14} />
                    <span className="text-xs font-medium tracking-wide">
                      {config.centerBadge.text}
                    </span>
                  </div>
               </div>

               {/* Right Column */}
               <div className="space-y-4 text-center order-3 lg:order-3 w-full max-w-xs lg:max-w-none">
                  <p className={cn("text-xs sm:text-sm font-bold uppercase tracking-[0.3em]", config.right.subColor)}>{config.right.label}</p>
                  <p className={cn("text-3xl sm:text-4xl lg:text-5xl font-extralight tracking-tight break-words", config.right.color)}>
                    {formatBRL(config.right.value)}
                  </p>
               </div>
            </div>

            <div className="mt-16 sm:mt-24 max-w-lg text-center px-4 space-y-8">
               <p className="text-slate-500 text-base sm:text-lg font-light italic leading-relaxed">
                  {type === 'meta' 
                    ? '"Uma meta sem um plano é apenas um desejo. Mantenha o foco e a disciplina."' 
                    : '"O controle financeiro não é sobre restrições, é sobre liberdade para fazer escolhas melhores no futuro."'}
               </p>
               
               {/* Breathing dots */}
               <div className="flex justify-center gap-3">
                 {[0, 1, 2].map((i) => (
                   <motion.div
                     key={i}
                     animate={{ 
                       opacity: [0.2, 0.8, 0.2],
                       scale: [1, 1.2, 1]
                     }}
                     transition={{ 
                       duration: 2.5, 
                       repeat: Infinity, 
                       delay: i * 0.4,
                       ease: "easeInOut"
                     }}
                     className="w-1.5 h-1.5 rounded-full bg-slate-600"
                   />
                 ))}
               </div>
            </div>
         </motion.div>

         {/* Background Ambient Animation */}
         <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
             <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(15,23,42,0.8),rgba(2,6,23,1))]" />
             <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[100px] animate-pulse-slower opacity-40" />
             <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[100px] animate-pulse-slower delay-1000 opacity-40" />
         </div>
      </motion.div>
    </AnimatePresence>
  );
}
