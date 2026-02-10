import React from 'react';
import { TrendingUp, TrendingDown, Activity, Zap } from 'lucide-react';

export default function BussolaAnalytics() {
  const analytics = [
    {
      title: 'Correlação SELIC vs Renda Fixa',
      description: 'Quando SELIC sobe, força de Renda Fixa aumenta em 85%',
      icon: TrendingUp,
      color: 'from-blue-500 to-blue-600'
    },
    {
      title: 'Correlação IPCA vs Renda Variável',
      description: 'Quando IPCA sobe, força de Renda Variável diminui em 60%',
      icon: TrendingDown,
      color: 'from-red-500 to-red-600'
    },
    {
      title: 'Impacto Dólar',
      description: 'Dólar em alta afeta negativamente Exterior em 45%',
      icon: Activity,
      color: 'from-purple-500 to-purple-600'
    }
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Análises Avançadas</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {analytics.map((item, index) => {
            const Icon = item.icon;
            return (
              <div key={index} className="p-6 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 hover:shadow-md transition-all hover:-translate-y-1">
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${item.color} flex items-center justify-center mb-4 shadow-lg shadow-blue-900/10`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Previsões */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500" />
            Previsões com IA
        </h2>
        <div className="space-y-4">
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <p className="font-semibold text-blue-900 dark:text-blue-300 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" /> Previsão: Renda Fixa em Alta
            </p>
            <p className="text-sm text-blue-800 dark:text-blue-400 mt-2">Baseado em tendência de SELIC, esperamos aumento de 15% na força de Renda Fixa nos próximos 7 dias.</p>
          </div>
          <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <p className="font-semibold text-green-900 dark:text-green-300 flex items-center gap-2">
                <Activity className="w-4 h-4" /> Previsão: Dólar Estável
            </p>
            <p className="text-sm text-green-800 dark:text-green-400 mt-2">Análise de mercado indica estabilidade do dólar. Bom momento para investimentos em Exterior.</p>
          </div>
        </div>
      </div>
    </div>
  );
}