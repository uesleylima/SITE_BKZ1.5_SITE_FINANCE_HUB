import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { BarChart3, Home, Wallet, TrendingUp, TrendingDown, DollarSign, AlertTriangle, ArrowRight, LayoutDashboard } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

const PatrimonyCards = ({ 
  data, 
  evolution, 
  revenueData, 
  isLoading, 
  onCardClick 
}) => {
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('pt-BR', { 
      style: 'currency', 
      currency: 'BRL',
      maximumFractionDigits: 0 
    }).format(val || 0);
  };

  const formatPercentage = (val) => {
    const absVal = Math.abs(val || 0);
    return `${val >= 0 ? '+' : '-'}${absVal.toFixed(1)}%`;
  };

  // --- Logic for "Geração de Caixa" Card ---
  const surplus = revenueData?.amount || 0; 
  const totalIncome = revenueData?.totalIncome || 1; 
  const isNegative = surplus < 0;
  const savingsRate = (surplus / totalIncome) * 100;

  // --- Logic for "Resumo Médio" / Rentabilidade ---
  const growthMetric = evolution?.totalChange || 0;
  const isGrowthPositive = growthMetric >= 0;

  const cards = [
    {
      id: 'total',
      title: 'PATRIMÔNIO TOTAL',
      value: data?.total || 0,
      change: evolution?.totalChange,
      icon: Wallet,
      color: 'purple',
      bgColor: 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-100 dark:border-indigo-800',
      textColor: 'text-indigo-700 dark:text-indigo-300',
      iconColor: 'text-indigo-600',
      route: '/investimentos?tab=patrimony'
    },
    {
      id: 'financial',
      title: 'PATRIMÔNIO INVESTIDO',
      value: data?.investimentos || 0,
      change: evolution?.investimentosChange,
      icon: BarChart3,
      color: 'blue',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800',
      textColor: 'text-blue-700 dark:text-blue-300',
      iconColor: 'text-blue-600',
      route: '/investimentos?tab=portfolio'
    },
    {
      id: 'manual',
      title: 'ATIVOS FÍSICOS',
      value: data?.ativosFisicos || 0,
      change: evolution?.ativosFisicosChange,
      icon: Home,
      color: 'emerald',
      bgColor: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-800',
      textColor: 'text-emerald-700 dark:text-emerald-300',
      iconColor: 'text-emerald-600',
      route: '/investimentos?tab=patrimony'
    },
    {
      id: 'revenue',
      title: 'GERAÇÃO DE CAIXA', // Renamed as requested
      value: surplus,
      change: isNegative ? null : savingsRate, 
      isSavingsRate: true, 
      icon: isNegative ? AlertTriangle : DollarSign,
      color: isNegative ? 'red' : 'green',
      bgColor: isNegative 
        ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' 
        : 'bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-800',
      textColor: isNegative 
        ? 'text-red-700 dark:text-red-300' 
        : 'text-green-700 dark:text-green-300',
      iconColor: isNegative ? 'text-red-600' : 'text-green-600',
      subtitle: 'Resultado Líquido', // Subtitle as requested
      warningText: isNegative ? 'Gasto > Ganho' : null,
      route: '/financas/dashboard',
      action: true
    },
    {
      id: 'growth',
      title: 'CRESCIMENTO MÉDIO',
      value: growthMetric,
      isPercentage: true, 
      change: null, 
      icon: isGrowthPositive ? TrendingUp : TrendingDown,
      bgColor: isGrowthPositive 
        ? 'bg-teal-50 dark:bg-teal-900/20 border-teal-100 dark:border-teal-800' 
        : 'bg-orange-50 dark:bg-orange-900/20 border-orange-100 dark:border-orange-800',
      textColor: isGrowthPositive 
        ? 'text-teal-700 dark:text-teal-300' 
        : 'text-orange-700 dark:text-orange-300',
      iconColor: isGrowthPositive ? 'text-teal-600' : 'text-orange-600',
      subtitle: 'Performance Global',
      route: '/investimentos?tab=evolution'
    }
  ];

  if (isLoading && (!data || (!data.total && data.total !== 0))) {
    return (
      <div className="mb-10 w-full">
         <div className="flex items-center justify-between mb-4 px-1">
            <div className="h-6 w-48 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
            <div className="h-6 w-32 bg-slate-100 dark:bg-slate-800 rounded-full animate-pulse" />
         </div>
         <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
           {[1, 2, 3, 4, 5].map((i) => (
             <div key={i} className="h-32 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse border border-slate-200 dark:border-slate-700" />
           ))}
         </div>
      </div>
    );
  }

  return (
    <div className="mb-10 w-full">
      <div className="flex items-center justify-between mb-4 px-1">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <LayoutDashboard className="w-5 h-5 text-blue-600" />
          Resumo Financeiro
        </h2>
        <span className="text-xs font-medium text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full border border-slate-200 dark:border-slate-700">
          Visão Geral em Tempo Real
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          
          let badgeContent = null;
          if (card.warningText) {
              badgeContent = (
                  <div className="flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300 border border-red-200 dark:border-red-800">
                      <AlertTriangle className="w-3 h-3 mr-1" />
                      {card.warningText}
                  </div>
              );
          } else if (card.change !== null && card.change !== undefined && card.change !== 0) {
              const isPositive = card.change >= 0;
              const text = card.isSavingsRate 
                  ? `${card.change.toFixed(0)}% da Renda`
                  : formatPercentage(card.change);
              
              badgeContent = (
                  <div className={cn(
                    "flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full",
                    isPositive 
                      ? "bg-white/50 text-emerald-700 dark:bg-white/10 dark:text-emerald-400" 
                      : "bg-white/50 text-red-700 dark:bg-white/10 dark:text-red-400"
                  )}>
                    {isPositive ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                    {text}
                  </div>
              );
          }

          return (
            <motion.div 
              key={card.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              <Card 
                className={cn(
                  "cursor-pointer border shadow-sm hover:shadow-md transition-all h-full relative overflow-hidden group", 
                  card.bgColor
                )}
                onClick={() => !card.action && onCardClick(card.route)}
              >
                <CardContent className="p-5 flex flex-col justify-between h-full relative z-10">
                  <div className="flex justify-between items-start mb-3">
                    <div className={cn("p-2 rounded-lg bg-white/80 dark:bg-black/20 backdrop-blur-sm shadow-sm", card.textColor)}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <Icon className={cn("absolute -bottom-4 -right-4 w-24 h-24 opacity-5 pointer-events-none transform -rotate-12 transition-transform group-hover:scale-110", card.textColor)} />
                  </div>
                  
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <p className={cn("text-[11px] font-bold uppercase tracking-wider opacity-70", card.textColor)}>
                        {card.title}
                      </p>
                      {badgeContent}
                    </div>
                    
                    <h3 className={cn("text-2xl font-black tracking-tight flex items-center gap-1 leading-none my-2", card.textColor)}>
                       {card.isPercentage 
                          ? <span>{card.value?.toFixed(1)}<span className="text-lg opacity-80">%</span></span>
                          : formatCurrency(card.value)
                       }
                    </h3>
                    
                    <p className="text-[10px] opacity-70 font-semibold text-slate-500 uppercase tracking-wide flex items-center">
                       {card.subtitle || 'Valor Atualizado'}
                       {card.route && !card.action && <ArrowRight className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />}
                    </p>
                    
                    {card.id === 'revenue' && isNegative && (
                         <p className="text-[10px] text-red-600 mt-2 font-bold bg-white/50 p-1 rounded inline-block">
                            ⚠️ Reduza despesas
                         </p>
                    )}
                  </div>

                  {card.action && (
                    <Button 
                      className={cn(
                          "w-full mt-3 shadow-sm h-7 text-[10px] font-bold uppercase tracking-wide",
                          isNegative 
                              ? "bg-red-600 hover:bg-red-700 text-white" 
                              : "bg-green-600 hover:bg-green-700 text-white"
                      )}
                      onClick={(e) => {
                        e.stopPropagation();
                        onCardClick(card.route);
                      }}
                    >
                      {isNegative ? 'Resolver' : 'Detalhes'}
                    </Button>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default PatrimonyCards;