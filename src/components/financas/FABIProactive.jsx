
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, CheckCircle2, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function FABIProactive({ dados, onClose }) {
  const [insight, setInsight] = useState(null);

  useEffect(() => {
    // Simulate FABI analysis
    const analyze = () => {
      // Example logic
      const receitas = Object.values(dados?.receitas || {}).reduce((a, b) => a + b, 0);
      const gastos = Object.values(dados?.gastos || {}).reduce((a, b) => a + b, 0); // Simplified check
      
      if (gastos > receitas && receitas > 0) {
        setInsight({
          type: 'warning',
          message: 'Cuidado! Suas despesas ultrapassaram suas receitas este mês.',
          action: 'Revisar Gastos'
        });
      } else if (receitas > gastos * 1.5 && gastos > 0) {
        setInsight({
          type: 'success',
          message: 'Parabéns! Você está economizando mais de 30% da sua renda.',
          action: 'Ver Investimentos'
        });
      } else {
         setInsight({
          type: 'question',
          message: 'Que tal revisar seus gastos fixos hoje?',
          action: 'Revisar Agora'
        });
      }
    };
    
    // Slight delay to appear natural
    const timer = setTimeout(analyze, 1500);
    return () => clearTimeout(timer);
  }, [dados]);

  if (!insight) return null;

  const styles = {
    warning: {
      bg: 'bg-yellow-500/10',
      border: 'border-yellow-500/20',
      icon: AlertTriangle,
      iconColor: 'text-yellow-500',
      text: 'text-yellow-100'
    },
    success: {
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/20',
      icon: CheckCircle2,
      iconColor: 'text-emerald-500',
      text: 'text-emerald-100'
    },
    question: {
      bg: 'bg-blue-500/10',
      border: 'border-blue-500/20',
      icon: HelpCircle,
      iconColor: 'text-blue-500',
      text: 'text-blue-100'
    }
  };

  const style = styles[insight.type];
  const Icon = style.icon;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20, height: 0 }}
        animate={{ opacity: 1, y: 0, height: 'auto' }}
        exit={{ opacity: 0, y: -20, height: 0 }}
        className={cn(
          "relative overflow-hidden rounded-xl border p-3 flex items-start gap-3 mb-6",
          style.bg,
          style.border
        )}
      >
        <div className={cn("p-2 rounded-lg bg-slate-950/30", style.iconColor)}>
           <Icon className="w-4 h-4" />
        </div>
        <div className="flex-1 pt-1">
          <p className={cn("text-sm font-medium leading-tight", style.text)}>
            <span className="font-bold opacity-70 mr-2">FABI:</span>
            {insight.message}
          </p>
          {insight.action && (
            <button className="text-xs font-bold underline mt-1 opacity-80 hover:opacity-100 transition-opacity">
              {insight.action}
            </button>
          )}
        </div>
        <button 
          onClick={() => { setInsight(null); if(onClose) onClose(); }}
          className="text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
