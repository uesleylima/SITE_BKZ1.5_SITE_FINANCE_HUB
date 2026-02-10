import React from 'react';
import { RefreshCw, TrendingUp, TrendingDown, Activity } from 'lucide-react';
import BussolaCharts from './BussolaCharts';
import { Button } from '@/components/ui/button';

export default function BussolaKPIs({ kpis, onRefresh }) {
  if (!kpis) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-slate-500">Carregando KPIs...</p>
      </div>
    );
  }

  const kpiCards = [
    {
      title: 'Força Média dos Produtos',
      value: kpis.averageStrength?.toFixed(1) || '0',
      unit: '%',
      icon: Activity,
      color: 'from-blue-500 to-blue-600',
      trend: kpis.strengthTrend || 'stable'
    },
    {
      title: 'Indicadores em Alta',
      value: kpis.indicatorsUp || '0',
      unit: 'indicadores',
      icon: TrendingUp,
      color: 'from-green-500 to-green-600',
      trend: 'up'
    },
    {
      title: 'Indicadores em Baixa',
      value: kpis.indicatorsDown || '0',
      unit: 'indicadores',
      icon: TrendingDown,
      color: 'from-red-500 to-red-600',
      trend: 'down'
    },
    {
      title: 'Posts Publicados',
      value: kpis.postsPublished || '0',
      unit: 'posts',
      icon: Activity,
      color: 'from-purple-500 to-purple-600',
      trend: 'stable'
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={index}
              className="bg-white dark:bg-slate-900 rounded-xl shadow-sm p-6 border-l-4 border-slate-200 dark:border-slate-800 hover:shadow-md transition-shadow relative overflow-hidden group"
              style={{ borderLeftColor: card.trend === 'up' ? '#22c55e' : card.trend === 'down' ? '#ef4444' : '#3b82f6' }}
            >
              <div className="flex items-start justify-between mb-4 relative z-10">
                <div>
                  <p className="text-slate-500 dark:text-slate-400 text-sm font-semibold">{card.title}</p>
                  <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                    {card.value}
                    <span className="text-lg text-slate-400 ml-1">{card.unit}</span>
                  </p>
                </div>
                <div className={`p-3 rounded-lg bg-gradient-to-br ${card.color} shadow-lg shadow-blue-900/10`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm font-medium relative z-10">
                {card.trend === 'up' && (
                  <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
                    <TrendingUp className="w-4 h-4" />
                    <span>Tendência de Alta</span>
                  </div>
                )}
                {card.trend === 'down' && (
                  <div className="flex items-center gap-1 text-red-600 dark:text-red-400">
                    <TrendingDown className="w-4 h-4" />
                    <span>Tendência de Baixa</span>
                  </div>
                )}
                {card.trend === 'stable' && (
                  <div className="flex items-center gap-1 text-slate-500">
                    <Activity className="w-4 h-4" />
                    <span>Estável</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Refresh Button */}
      <div className="flex justify-end">
        <Button
          onClick={onRefresh}
          variant="outline"
          className="gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Atualizar Dados
        </Button>
      </div>

      {/* Charts */}
      <BussolaCharts />

      {/* Insights */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
          <Activity className="w-5 h-5 text-blue-500" />
          Insights Automáticos
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/50 rounded-lg">
            <p className="font-semibold text-green-800 dark:text-green-300 mb-2 flex items-center gap-2">
               <TrendingUp className="w-4 h-4" /> Produtos em Alta
            </p>
            <p className="text-sm text-green-700 dark:text-green-400/80">{kpis.topProducts?.join(', ') || 'Nenhum'}</p>
          </div>
          <div className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-lg">
            <p className="font-semibold text-red-800 dark:text-red-300 mb-2 flex items-center gap-2">
               <TrendingDown className="w-4 h-4" /> Produtos em Baixa
            </p>
            <p className="text-sm text-red-700 dark:text-red-400/80">{kpis.bottomProducts?.join(', ') || 'Nenhum'}</p>
          </div>
          <div className="p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/50 rounded-lg">
            <p className="font-semibold text-blue-800 dark:text-blue-300 mb-2 flex items-center gap-2">
               <Activity className="w-4 h-4" /> Tendência de Mercado
            </p>
            <p className="text-sm text-blue-700 dark:text-blue-400/80">{kpis.marketTrend || 'Estável'}</p>
          </div>
          <div className="p-4 bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900/50 rounded-lg">
            <p className="font-semibold text-purple-800 dark:text-purple-300 mb-2 flex items-center gap-2">
               <Activity className="w-4 h-4" /> Atividade de Posts
            </p>
            <p className="text-sm text-purple-700 dark:text-purple-400/80">{kpis.postActivity || 'Normal'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}