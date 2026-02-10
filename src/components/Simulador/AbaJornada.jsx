
import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Flag, AlertTriangle, ArrowUpRight, Target } from 'lucide-react';
import { formatBRL } from '@/utils/currency';
import { differenceInMonths } from 'date-fns';

export default function AbaJornada({ goals = [] }) {
  
  const calculateMonthlyImpact = (meta) => {
    // 1. Direct monthly contribution
    const contribution = Number(meta.monthly_contribution || meta.aporte_mensal || 0);
    if (contribution > 0) return contribution;

    // 2. Calculate based on target and deadline
    const target = Number(meta.target_amount || meta.valor_meta || 0);
    const current = Number(meta.current_amount || meta.valor_atual || 0);
    const needed = target - current;
    
    // Check for target date
    const targetDate = meta.target_date || meta.data_conclusao;
    
    if (needed > 0 && targetDate) {
        const months = differenceInMonths(new Date(targetDate), new Date());
        if (months > 0) {
            return needed / months;
        }
    }
    
    return 0;
  };

  // Calculate total monthly contribution needed for all goals
  const totalMonthlyNeed = useMemo(() => {
     if (!goals || !Array.isArray(goals) || goals.length === 0) return 0;
     
     return goals.reduce((acc, goal) => {
        return acc + calculateMonthlyImpact(goal);
     }, 0);
  }, [goals]);

  // Mock threshold - in real app, compare with user income
  const SUGGESTED_LIMIT = 5000; 
  const isHighImpact = totalMonthlyNeed > SUGGESTED_LIMIT;

  return (
    <div className="bg-gradient-to-r from-slate-900 to-slate-800 backdrop-blur-md rounded-xl border border-white/10 p-6 md:p-8 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16" />

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
        <div className="max-w-xl">
           <h3 className="text-2xl font-bold text-white flex items-center gap-2 mb-2">
             <Flag className="w-6 h-6 text-blue-400" />
             Sua Jornada de Vida
           </h3>
           <p className="text-slate-400 text-sm md:text-base">
             Visualize o impacto acumulado de todas as suas metas no seu orçamento mensal.
             Planeje com sabedoria para não comprometer seu presente.
           </p>
        </div>

        <div className={`
           px-6 py-4 rounded-xl border flex flex-col items-start min-w-[220px] transition-colors
           ${isHighImpact ? 'bg-orange-500/10 border-orange-500/30' : 'bg-green-500/10 border-green-500/30'}
        `}>
          <div className="text-xs uppercase font-bold tracking-wider mb-1 opacity-70 flex items-center gap-2 text-white/70">
             Impacto Mensal Total
          </div>
          <div className={`text-3xl font-black ${isHighImpact ? 'text-orange-400' : 'text-green-400'}`}>
             {formatBRL(totalMonthlyNeed)}
          </div>
          
          <div className="mt-2 flex items-center gap-1.5 text-xs font-medium">
             {totalMonthlyNeed === 0 ? (
                <span className="text-slate-400">Nenhuma meta ativa</span>
             ) : isHighImpact ? (
                <span className="text-orange-300 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Atenção ao orçamento</span>
             ) : (
                <span className="text-green-300 flex items-center gap-1"><ArrowUpRight className="w-3 h-3" /> Orçamento saudável</span>
             )}
          </div>
        </div>
      </div>

      {/* Mini Timeline / Cards */}
      <div className="mt-8 pt-6 border-t border-white/5">
         {goals.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-6 text-slate-500 text-sm gap-2 border border-dashed border-white/10 rounded-lg">
               <Target className="w-8 h-8 opacity-20" />
               <p>Nenhuma meta cadastrada ainda. Use os simuladores acima para criar novas metas.</p>
            </div>
         ) : (
            <div className="flex items-center gap-3 overflow-x-auto pb-4 custom-scrollbar">
               {goals.map((goal, idx) => {
                  const monthlyImpact = calculateMonthlyImpact(goal);
                  return (
                    <motion.div 
                        key={goal.id || idx} 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="flex-shrink-0 bg-slate-800/80 border border-white/10 rounded-lg p-3 w-44 hover:bg-slate-750 hover:border-blue-500/30 transition-all group"
                    >
                        <div className="flex items-center gap-2 mb-2">
                            <div className="w-2 h-2 rounded-full bg-blue-500" />
                            <div className="text-xs text-slate-300 font-medium truncate w-full" title={goal.goal_name}>{goal.goal_name || goal.titulo || 'Meta Sem Nome'}</div>
                        </div>
                        <div className="text-lg font-bold text-white tracking-tight">{formatBRL(goal.target_amount || goal.valor_meta || 0)}</div>
                        <div className="text-[10px] text-blue-400 mt-1 font-medium bg-blue-500/10 inline-block px-1.5 py-0.5 rounded">
                            + {formatBRL(monthlyImpact)}/mês
                        </div>
                    </motion.div>
                  )
               })}
            </div>
         )}
      </div>
    </div>
  );
}
