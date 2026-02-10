import React, { useState } from 'react';
import { Zap, Clock, CheckCircle, AlertCircle } from 'lucide-react';

export default function BussolaAutomation() {
  const [automations, setAutomations] = useState([
    {
      id: 1,
      name: 'Atualizar Indicadores',
      description: 'Busca dados de indicadores a cada 1 hora',
      frequency: 'A cada 1 hora',
      status: 'active',
      lastRun: new Date(Date.now() - 30 * 60 * 1000),
      nextRun: new Date(Date.now() + 30 * 60 * 1000)
    },
    {
      id: 2,
      name: 'Gerar Análise Diária',
      description: 'Gera análise automática todos os dias às 8h',
      frequency: 'Diariamente às 8h',
      status: 'active',
      lastRun: new Date(Date.now() - 16 * 60 * 60 * 1000),
      nextRun: new Date(Date.now() + 8 * 60 * 60 * 1000)
    },
    {
      id: 3,
      name: 'Publicar Posts Agendados',
      description: 'Publica posts agendados automaticamente',
      frequency: 'A cada 30 minutos',
      status: 'active',
      lastRun: new Date(Date.now() - 15 * 60 * 1000),
      nextRun: new Date(Date.now() + 15 * 60 * 1000)
    },
    {
      id: 4,
      name: 'Gerar Relatório Semanal',
      description: 'Gera relatório semanal toda segunda-feira',
      frequency: 'Toda segunda-feira às 9h',
      status: 'inactive',
      lastRun: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      nextRun: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000)
    }
  ]);

  const handleToggleAutomation = (id) => {
    setAutomations(automations.map(auto =>
      auto.id === id ? { ...auto, status: auto.status === 'active' ? 'inactive' : 'active' } : auto
    ));
  };

  const handleRunNow = (id) => {
    alert(`Executando automação ${id} agora...`);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Automações Ativas */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
            <Zap className="w-5 h-5 text-purple-500" />
            Automações Inteligentes
        </h2>
        
        <div className="space-y-4">
          {automations.map(auto => (
            <div key={auto.id} className="p-6 border border-slate-200 dark:border-slate-700 rounded-lg hover:shadow-md transition bg-slate-50 dark:bg-slate-800/50">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className={`p-3 rounded-lg ${auto.status === 'active' ? 'bg-green-100 dark:bg-green-900/30' : 'bg-slate-200 dark:bg-slate-700'}`}>
                    <Zap className={`w-5 h-5 ${auto.status === 'active' ? 'text-green-600 dark:text-green-400' : 'text-slate-500 dark:text-slate-400'}`} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-900 dark:text-white">{auto.name}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{auto.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    auto.status === 'active'
                      ? 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}>
                    {auto.status === 'active' ? '✓ Ativo' : 'Inativo'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                <div>
                  <p className="text-slate-500 dark:text-slate-400 text-xs uppercase font-bold tracking-wider">Frequência</p>
                  <p className="font-semibold text-slate-900 dark:text-white mt-1">{auto.frequency}</p>
                </div>
                <div>
                  <p className="text-slate-500 dark:text-slate-400 text-xs uppercase font-bold tracking-wider">Última execução</p>
                  <p className="font-semibold text-slate-900 dark:text-white mt-1">{auto.lastRun.toLocaleString('pt-BR')}</p>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => handleRunNow(auto.id)}
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition text-sm"
                >
                  Executar Agora
                </button>
                <button
                  onClick={() => handleToggleAutomation(auto.id)}
                  className={`flex-1 px-4 py-2 rounded-lg font-semibold transition text-sm ${
                    auto.status === 'active'
                      ? 'bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-300 dark:hover:bg-red-900/40'
                      : 'bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-900/20 dark:text-green-300 dark:hover:bg-green-900/40'
                  }`}
                >
                  {auto.status === 'active' ? 'Desativar' : 'Ativar'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Logs de Execução */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
             <Clock className="w-5 h-5 text-slate-500" />
            Logs de Execução
        </h2>
        
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-900/30 rounded-lg">
            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-500 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-green-900 dark:text-green-300">Atualizar Indicadores - Sucesso</p>
              <p className="text-xs text-green-700 dark:text-green-500/70">Há 30 minutos</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-900/30 rounded-lg">
            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-500 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-green-900 dark:text-green-300">Publicar Posts Agendados - Sucesso</p>
              <p className="text-xs text-green-700 dark:text-green-500/70">Há 15 minutos</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-900/30 rounded-lg">
            <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-500 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-yellow-900 dark:text-yellow-300">Gerar Análise Diária - Aviso</p>
              <p className="text-xs text-yellow-700 dark:text-yellow-500/70">Próxima execução em 8 horas</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}