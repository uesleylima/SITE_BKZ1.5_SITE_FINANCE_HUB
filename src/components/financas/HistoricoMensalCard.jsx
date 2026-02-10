
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, BarChart3, TrendingUp, TrendingDown, Check, Smile, Frown, Meh } from 'lucide-react';
import { formatBRL } from '@/utils/currency';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

export default function HistoricoMensalCard({ mesSelecionado, onMesSelect, resumoDados }) {
  const [showComparison, setShowComparison] = useState(false);
  const anoSelecionado = mesSelecionado.getFullYear();
  const mesAtual = new Date().getMonth();
  const anoAtual = new Date().getFullYear();

  const handleAnoAnterior = () => {
    const novaData = new Date(mesSelecionado);
    novaData.setFullYear(anoSelecionado - 1);
    onMesSelect(novaData);
  };

  const handleAnoProximo = () => {
    const novaData = new Date(mesSelecionado);
    novaData.setFullYear(anoSelecionado + 1);
    onMesSelect(novaData);
  };

  const handleMesClick = (mesIndex) => {
    const novaData = new Date(anoSelecionado, mesIndex, 1);
    onMesSelect(novaData);
  };

  const meses = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const geracaoCaixa = (resumoDados?.totalReceitas || 0) - (resumoDados?.totalGastos || 0);
  const isPositive = geracaoCaixa >= 0;

  // Mock data for sparkline
  const sparklineData = Array.from({length: 10}, (_, i) => ({
      name: i,
      value: Math.random() * 1000 + (isPositive ? 500 : 0)
  }));

  const MoodIcon = isPositive ? Smile : (geracaoCaixa === 0 ? Meh : Frown);

  return (
    <Card className="h-auto min-h-[420px] bg-slate-900/50 backdrop-blur-sm border border-white/10 rounded-2xl shadow-lg hover:shadow-2xl hover:bg-slate-900/70 hover:border-white/20 transition-all duration-300 ring-1 ring-white/5 flex flex-col mb-2 relative overflow-hidden">
      
      <CardHeader className="pb-2 pt-6 border-b border-white/5 relative z-10">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-blue-500/10 rounded-lg border border-blue-500/20 text-blue-400">
                <BarChart3 className="w-5 h-5" />
             </div>
             <div>
               <CardTitle className="text-lg font-bold text-white tracking-wide">Histórico Mensal</CardTitle>
               <p className="text-[10px] text-blue-400/80 font-mono uppercase tracking-widest mt-0.5">Análise Temporal</p>
             </div>
          </div>
          <div className="flex items-center gap-1 bg-slate-950/50 rounded-lg p-1 border border-white/10 shadow-inner">
            <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-white" onClick={handleAnoAnterior}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm font-bold w-12 text-center text-white">{anoSelecionado}</span>
            <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-white" onClick={handleAnoProximo}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-6 pb-8 flex-1 flex flex-col justify-between space-y-6 relative z-10">
        {/* Timeline Horizontal Interativa */}
        <div className="flex overflow-x-auto pb-4 gap-2 no-scrollbar snap-x">
          {meses.map((mes, index) => {
            const isSelected = mesSelecionado.getMonth() === index && mesSelecionado.getFullYear() === anoSelecionado;
            const isCurrent = index === mesAtual && anoSelecionado === anoAtual;
            
            return (
              <motion.button
                key={mes}
                onClick={() => handleMesClick(index)}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
                className={cn(
                  "relative min-w-[80px] p-3 text-xs font-bold rounded-xl transition-all duration-300 border flex flex-col items-center justify-center snap-center",
                  isSelected 
                    ? "bg-gradient-to-br from-blue-600 to-blue-500 text-white border-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.4)] scale-105 z-10 ring-1 ring-blue-300/50" 
                    : isCurrent
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20"
                      : "bg-slate-950/30 text-slate-400 border-white/5 hover:bg-slate-800 hover:border-white/20 hover:text-white"
                )}
              >
                <span className="text-[10px] opacity-70 mb-1 font-mono">{index + 1}</span>
                {mes.substring(0, 3)}
                {isSelected && (
                  <motion.div 
                    layoutId="selectedIndicator"
                    className="absolute -bottom-1 w-1 h-1 bg-white rounded-full"
                  />
                )}
              </motion.button>
            );
          })}
        </div>

        <div className="space-y-4 pt-4 border-t border-white/5 mt-auto">
           <div className="flex justify-between items-center mb-2">
               <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
                Resumo de <span className="text-white">{meses[mesSelecionado.getMonth()]}</span>
               </h4>
               <Button 
                 variant="ghost" 
                 size="sm" 
                 className="h-6 text-[10px] text-slate-400 hover:text-white hover:bg-white/5"
                 onClick={() => setShowComparison(!showComparison)}
               >
                 {showComparison ? "Ocultar Comparação" : "Comparar mês anterior"}
               </Button>
           </div>
           
           <AnimatePresence mode="wait">
             {showComparison ? (
               <motion.div 
                 initial={{ opacity: 0, height: 0 }}
                 animate={{ opacity: 1, height: 'auto' }}
                 exit={{ opacity: 0, height: 0 }}
                 className="bg-slate-950/50 rounded-xl p-3 border border-white/5 mb-2 overflow-hidden"
               >
                  <div className="flex justify-between items-center text-xs">
                     <span className="text-slate-400">vs Mês Anterior</span>
                     <span className="flex items-center gap-1 text-emerald-400 font-bold">
                       <TrendingUp className="w-3 h-3" /> +12.5%
                     </span>
                  </div>
               </motion.div>
             ) : null}
           </AnimatePresence>

           <div className="grid grid-cols-2 gap-3">
              <div className="bg-emerald-500/5 p-3 rounded-xl border border-emerald-500/20 hover:bg-emerald-500/10 transition-colors group">
                 <p className="text-[10px] text-emerald-400 font-bold uppercase mb-1 tracking-wider group-hover:text-emerald-300">Receitas</p>
                 <p className="text-sm font-black text-white">{formatBRL(resumoDados?.totalReceitas || 0)}</p>
              </div>
              <div className="bg-rose-500/5 p-3 rounded-xl border border-rose-500/20 hover:bg-rose-500/10 transition-colors group">
                 <p className="text-[10px] text-rose-400 font-bold uppercase mb-1 tracking-wider group-hover:text-rose-300">Gastos</p>
                 <p className="text-sm font-black text-white">{formatBRL(resumoDados?.totalGastos || 0)}</p>
              </div>
           </div>

           <div className={cn(
             "relative p-4 rounded-xl border flex items-center justify-between shadow-lg backdrop-blur-md overflow-hidden",
             isPositive 
               ? "bg-blue-500/10 border-blue-500/20 text-blue-100" 
               : "bg-orange-500/10 border-orange-500/20 text-orange-100"
           )}>
              {/* Sparkline Background */}
              <div className="absolute bottom-0 left-0 w-full h-12 opacity-20 pointer-events-none">
                 <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={sparklineData}>
                      <Area 
                        type="monotone" 
                        dataKey="value" 
                        stroke={isPositive ? "#3b82f6" : "#f97316"} 
                        fill={isPositive ? "#3b82f6" : "#f97316"} 
                        strokeWidth={2}
                      />
                    </AreaChart>
                 </ResponsiveContainer>
              </div>

              <div className="relative z-10 flex items-center gap-3">
                 <div className={cn(
                   "p-2 rounded-lg flex items-center justify-center",
                   isPositive ? "bg-blue-500/20 text-blue-400" : "bg-orange-500/20 text-orange-400"
                 )}>
                    <MoodIcon className="w-5 h-5" />
                 </div>
                 <div>
                    <p className="text-[10px] font-bold opacity-70 uppercase tracking-wider">Resultado</p>
                    <p className="text-lg font-black tracking-tight">
                       {formatBRL(geracaoCaixa)}
                    </p>
                 </div>
              </div>
              <div className="relative z-10 text-right">
                  <p className="text-[10px] font-bold opacity-70 uppercase tracking-wider">Margem</p>
                  <p className="text-lg font-black tracking-tight">
                    {resumoDados?.totalReceitas > 0 
                      ? ((geracaoCaixa / resumoDados.totalReceitas) * 100).toFixed(0) 
                      : 0}%
                  </p>
              </div>
           </div>
        </div>
      </CardContent>
    </Card>
  );
}
