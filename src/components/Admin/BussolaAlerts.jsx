import React, { useState } from 'react';
import { AlertCircle, Bell, Trash2, CheckCircle } from 'lucide-react';

export default function BussolaAlerts() {
  const [alerts, setAlerts] = useState([
    {
      id: 1,
      type: 'indicator',
      title: 'SELIC em Alta',
      message: 'SELIC subiu para 15.5%. Renda Fixa em alta.',
      priority: 'high',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000)
    },
    {
      id: 2,
      type: 'product',
      title: 'Renda Variável em Baixa',
      message: 'Força de Renda Variável caiu 10% nos últimos 3 dias.',
      priority: 'medium',
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000)
    },
    {
      id: 3,
      type: 'post',
      title: 'Baixo Engajamento',
      message: 'Último post teve 30% menos engajamento que a média.',
      priority: 'low',
      timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
    }
  ]);

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800';
      case 'medium':
        return 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800';
      case 'low':
        return 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800';
      default:
        return 'bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700';
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200';
      case 'medium':
        return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200';
      case 'low':
        return 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200';
      default:
        return 'bg-gray-100 dark:bg-slate-800 text-gray-800 dark:text-slate-200';
    }
  };

  const handleDeleteAlert = (id) => {
    setAlerts(alerts.filter(alert => alert.id !== id));
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Alertas Ativos */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
            <Bell className="w-5 h-5 text-amber-500" />
            Alertas Ativos
        </h2>
        
        {alerts.length === 0 ? (
          <div className="text-center py-12">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4 opacity-50" />
            <p className="text-slate-500">Tudo limpo! Nenhum alerta no momento.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map(alert => (
              <div
                key={alert.id}
                className={`p-4 border rounded-lg flex items-start justify-between ${getPriorityColor(alert.priority)} transition-all`}
              >
                <div className="flex items-start gap-4 flex-1">
                  <AlertCircle className={`w-5 h-5 flex-shrink-0 mt-1 ${alert.priority === 'high' ? 'text-red-600' : 'text-slate-500'}`} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-slate-900 dark:text-white">{alert.title}</h3>
                      <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${getPriorityBadge(alert.priority)}`}>
                        {alert.priority}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 mb-2">{alert.message}</p>
                    <p className="text-xs text-slate-500">
                      {alert.timestamp.toLocaleString('pt-BR')}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteAlert(alert.id)}
                  className="p-2 hover:bg-black/10 dark:hover:bg-white/10 rounded-lg transition flex-shrink-0 text-slate-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Configurar Alertas */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Configurar Alertas</h2>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800/50">
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">SELIC em Alta</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Alertar quando SELIC subir mais de 0.5%</p>
            </div>
            <input type="checkbox" defaultChecked className="w-5 h-5 accent-blue-600" />
          </div>

          <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800/50">
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">Produto em Baixa</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Alertar quando força cair mais de 10%</p>
            </div>
            <input type="checkbox" defaultChecked className="w-5 h-5 accent-blue-600" />
          </div>

          <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800/50">
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">Baixo Engajamento</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Alertar quando engajamento cair 30%</p>
            </div>
            <input type="checkbox" defaultChecked className="w-5 h-5 accent-blue-600" />
          </div>
        </div>
      </div>
    </div>
  );
}