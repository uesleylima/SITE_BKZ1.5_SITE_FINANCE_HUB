
import React from 'react';
import { Card } from '@/components/ui/card';
import { formatBRL } from '@/utils/currency';
import { Scale, ArrowRight, Percent, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import GeracaoCaixaAnimado from './GeracaoCaixaAnimado';

export default function BalancaWidget({ totalReceitas, totalDespesas, geracaoCaixa }) {
  const isPositive = geracaoCaixa >= 0;
  
  const totalVolume = (totalReceitas + totalDespesas) || 1;
  const percentReceitas = totalVolume > 1 ? Math.min((totalReceitas / totalVolume) * 100, 100) : 0;
  const percentDespesas = totalVolume > 1 ? Math.min((totalDespesas / totalVolume) * 100, 100) : 0;
  const margin = totalReceitas > 0 ? ((totalReceitas - totalDespesas) / totalReceitas) * 100 : 0;

  // Health Score Logic
  let scoreMargin = Math.min(Math.max((margin / 20) * 100, 0), 100);
  const expenseRatio = totalReceitas > 0 ? (totalDespesas / totalReceitas) : 1;
  let scoreExpense = 0;
  if (expenseRatio < 0.5) scoreExpense = 100;
  else if (expenseRatio > 1) scoreExpense = 0;
  else scoreExpense = (1 - expenseRatio) * 200;
  
  let scoreRevenue = totalReceitas > 0 ? 100 : 0;
  const healthScore = Math.round((scoreMargin * 0.5) + (scoreExpense * 0.3) + (scoreRevenue * 0.2));

  const getHealthBg = (score) => {
    if (score >= 80) return "bg-emerald-500";
    if (score >= 50) return "bg-yellow-500";
    return "bg-red-500";
  };

  const kpis = [
      {
          label: 'Entrada',
          value: totalReceitas,
          subLabel: 'Capacidade Total',
          icon: ArrowRight,
          iconClass: 'rotate-[-45deg] text-emerald-500',
          color: 'emerald',
          format: true
      },
      {
          label: 'Saída',
          value: totalDespesas,
          subLabel: `${Math.round(percentDespesas)}% comprometido`,
          icon: ArrowRight,
          iconClass: 'rotate-[45deg] text-red-500',
          color: 'red',
          format: true
      },
      {
          label: 'Margem',
          value: margin,
          subLabel: 'Profitabilidade',
          icon: Percent,
          iconClass: 'text-blue-500',
          color: 'blue',
          format: false,
          suffix: '%'
      },
      {
          label: 'Saúde',
          value: healthScore,
          subLabel: 'Score Geral',
          icon: Activity,
          iconClass: healthScore >= 50 ? 'text-emerald-500' : 'text-red-500',
          color: 'cyan',
          format: false,
          suffix: '/100',
          bar: true
      }
  ];

  return (
    <Card className="h-full border-none shadow-none bg-transparent flex flex-col gap-6">
      
      {/* Main Balance Visual - Premium Hover Effects */}
      <div className={cn(
          "bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6 sm:p-8 flex-1 flex flex-col items-center justify-center relative overflow-hidden group ring-1 ring-white/5 transition-all duration-300",
          "hover:bg-slate-900/70 hover:-translate-y-1 hover:shadow-2xl hover:border-blue-500/40 hover:shadow-blue-500/30"
      )}>
        
        {/* Ambient Glow */}
        <div className={cn(
          "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full blur-[100px] opacity-10 pointer-events-none transition-colors duration-700",
          isPositive ? "bg-emerald-500" : "bg-red-500"
        )} />

        <div className="relative z-10 w-full flex flex-col items-center">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-8 flex items-center gap-2 group-hover:text-blue-400 transition-colors">
                <Scale className="w-4 h-4 text-cyan-400 group-hover:animate-pulse" /> Balanço Mensal
            </h3>

            {/* Visual Balance Bar */}
            <div className="w-full max-w-sm h-10 bg-slate-950 rounded-full flex overflow-hidden mb-6 relative shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)] ring-1 ring-white/5 p-1">
                <motion.div 
                    className="bg-gradient-to-r from-emerald-600 to-emerald-400 h-full rounded-l-full relative flex items-center justify-start pl-3"
                    initial={{ width: 0 }}
                    animate={{ width: `${percentReceitas}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                >
                    {percentReceitas > 15 && <span className="text-[10px] font-bold text-slate-950 truncate">ENTRADA</span>}
                </motion.div>
                
                <div className="w-[2px] h-full bg-slate-950 z-10 mx-[-1px]" />
                
                <motion.div 
                    className="bg-gradient-to-l from-red-600 to-red-400 h-full rounded-r-full relative flex items-center justify-end pr-3 ml-auto"
                    initial={{ width: 0 }}
                    animate={{ width: `${percentDespesas}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                >
                   {percentDespesas > 15 && <span className="text-[10px] font-bold text-slate-950 truncate">SAÍDA</span>}
                </motion.div>
            </div>

            <div className="flex justify-between w-full max-w-sm text-xs font-bold mb-10 px-1">
                <span className="text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                    {Math.round(percentReceitas)}%
                </span>
                <span className="text-red-400 bg-red-500/10 px-3 py-1 rounded-full border border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.2)]">
                    {Math.round(percentDespesas)}%
                </span>
            </div>

            <GeracaoCaixaAnimado geracaoCaixa={geracaoCaixa} />

        </div>
      </div>
      
      {/* Mini KPIs Row - Individual Premium Hover */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => (
            <div 
                key={idx}
                className={cn(
                    "bg-slate-900/40 p-4 rounded-xl border border-white/5 flex flex-col justify-between h-28 relative overflow-hidden group hover:-translate-y-1 hover:bg-slate-900/80 transition-all duration-300 hover:scale-105",
                    kpi.color === 'emerald' && "hover:border-emerald-500/40 hover:shadow-lg hover:shadow-emerald-500/30",
                    kpi.color === 'red' && "hover:border-red-500/40 hover:shadow-lg hover:shadow-red-500/30",
                    kpi.color === 'blue' && "hover:border-blue-500/40 hover:shadow-lg hover:shadow-blue-500/30",
                    kpi.color === 'cyan' && "hover:border-cyan-500/40 hover:shadow-lg hover:shadow-cyan-500/30"
                )}
            >
                {/* Background Gradient on Hover */}
                <div className={cn(
                    "absolute inset-0 bg-gradient-to-br to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300",
                    kpi.color === 'emerald' && "from-emerald-500/10",
                    kpi.color === 'red' && "from-red-500/10",
                    kpi.color === 'blue' && "from-blue-500/10",
                    kpi.color === 'cyan' && "from-cyan-500/10"
                )} />

                <div className="flex justify-between items-start relative z-10">
                   <span className={cn(
                       "text-[10px] uppercase font-bold text-slate-500 transition-colors",
                       kpi.color === 'emerald' && "group-hover:text-emerald-400",
                       kpi.color === 'red' && "group-hover:text-red-400",
                       kpi.color === 'blue' && "group-hover:text-blue-400",
                       kpi.color === 'cyan' && "group-hover:text-cyan-400"
                   )}>{kpi.label}</span>
                   <kpi.icon className={cn("w-4 h-4 transition-transform group-hover:scale-110 group-hover:animate-pulse", kpi.iconClass)} />
                </div>
                
                <div className="relative z-10">
                   <div className={cn(
                       "text-lg font-bold text-white tracking-tight truncate transition-all duration-300 group-hover:scale-105 group-hover:origin-left",
                       kpi.color === 'red' && "text-red-100",
                       kpi.color === 'blue' && margin < 0 && "text-red-400"
                   )}>
                       {kpi.format ? formatBRL(kpi.value) : (typeof kpi.value === 'number' ? kpi.value.toFixed(kpi.label === 'Margem' ? 1 : 0) : kpi.value)}{kpi.suffix || ''}
                   </div>
                   <div className={cn(
                       "text-[10px] font-medium opacity-80 transition-colors",
                       kpi.color === 'emerald' ? "text-emerald-400/70 group-hover:text-emerald-400" :
                       kpi.color === 'red' ? "text-red-400/70 group-hover:text-red-400" :
                       kpi.color === 'blue' ? "text-blue-400/70 group-hover:text-blue-400" :
                       "text-cyan-400/70 group-hover:text-cyan-400"
                   )}>{kpi.subLabel}</div>
                   
                   {kpi.bar && (
                       <div className="w-full h-1 bg-slate-800 rounded-full mt-2 overflow-hidden">
                          <div 
                            className={cn("h-full rounded-full shadow-[0_0_8px_currentColor]", getHealthBg(kpi.value))} 
                            style={{ width: `${Math.min(kpi.value, 100)}%` }} 
                          />
                       </div>
                   )}
                </div>
            </div>
        ))}
      </div>
    </Card>
  );
}
