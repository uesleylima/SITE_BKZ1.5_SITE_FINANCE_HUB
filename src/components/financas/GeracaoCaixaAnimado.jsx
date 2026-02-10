
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, Scale } from 'lucide-react';
import { formatBRL } from '@/utils/currency';
import { cn } from '@/lib/utils';

const AnimatedNumber = ({ value }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 1200;
    const startTime = performance.now();
    const end = Math.abs(value);

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 4); // easeOutQuart
      
      const current = start + (end - start) * ease;
      setDisplayValue(value < 0 ? -current : current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }, [value]);

  return formatBRL(displayValue);
};

export default function GeracaoCaixaAnimado({ geracaoCaixa, className }) {
  const isPositive = geracaoCaixa >= 0;

  return (
    <div className={cn(
        "relative w-full p-6 rounded-2xl border flex flex-col items-center justify-center transition-all duration-500 group-hover:scale-[1.05]",
        isPositive 
          ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-100 group-hover:border-emerald-500/40 group-hover:shadow-[0_0_20px_rgba(16,185,129,0.15)]" 
          : "bg-red-500/5 border-red-500/20 text-red-100 group-hover:border-red-500/40 group-hover:shadow-[0_0_20px_rgba(239,68,68,0.15)]",
        !isPositive && "animate-pulse-slow", // Custom slower pulse for negative
        className
    )}>
         {/* Animated Icon */}
         <motion.div 
           initial={{ scale: 0, opacity: 0 }}
           animate={{ scale: 1, opacity: 1 }}
           transition={{ delay: 0, type: "spring", stiffness: 200, damping: 15 }}
           className={cn(
             "absolute -top-6 p-3 rounded-full shadow-lg border-4 border-slate-900 transition-transform duration-300 group-hover:-translate-y-1 z-20",
             isPositive ? "bg-gradient-to-br from-emerald-500 to-emerald-600 text-white" : "bg-gradient-to-br from-red-500 to-red-600 text-white"
         )}>
             {isPositive ? <TrendingUp className="w-6 h-6" /> : <TrendingDown className="w-6 h-6" />}
         </motion.div>

         {/* Label Fade In */}
         <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 0.6, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-4 text-[10px] font-bold uppercase tracking-[0.2em]"
         >
            Geração de Caixa
         </motion.p>
         
         {/* Number Animation */}
         <motion.h2 
            className="text-4xl sm:text-5xl font-black tracking-tighter my-2 drop-shadow-xl"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
         >
             <AnimatedNumber value={geracaoCaixa} />
         </motion.h2>

         {/* Message Fade In */}
         <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.8 }}
            transition={{ delay: 0.3 }}
            className="text-sm font-medium max-w-[240px] text-center leading-snug"
         >
             {isPositive 
               ? "Ótimo trabalho! Fluxo positivo." 
               : "Atenção necessária. Fluxo negativo."}
         </motion.p>
    </div>
  );
}
