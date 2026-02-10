import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { syncMonitoring } from '@/services/syncMonitoring';
import { Activity, CheckCircle, AlertCircle, Clock } from 'lucide-react';

export default function SyncMonitoringDashboard() {
  const [metrics, setMetrics] = useState(null);
  const [recentErrors, setRecentErrors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const m = await syncMonitoring.getMetrics();
      const e = await syncMonitoring.getRecentErrors();
      setMetrics(m);
      setRecentErrors(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Carregando métricas...</div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
               <div>
                 <p className="text-sm font-medium text-slate-500">Taxa de Sucesso</p>
                 <h3 className="text-2xl font-bold text-slate-900">{metrics?.successRate}%</h3>
               </div>
               <Activity className="h-8 w-8 text-blue-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
               <div>
                 <p className="text-sm font-medium text-slate-500">Sincronizações</p>
                 <h3 className="text-2xl font-bold text-slate-900">{metrics?.total}</h3>
               </div>
               <CheckCircle className="h-8 w-8 text-green-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
               <div>
                 <p className="text-sm font-medium text-slate-500">Erros</p>
                 <h3 className="text-2xl font-bold text-red-600">{metrics?.errors}</h3>
               </div>
               <AlertCircle className="h-8 w-8 text-red-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
               <div>
                 <p className="text-sm font-medium text-slate-500">Última Execução</p>
                 <h3 className="text-sm font-bold text-slate-900 pt-1">
                    {metrics?.lastSync ? new Date(metrics.lastSync).toLocaleTimeString() : 'Nunca'}
                 </h3>
               </div>
               <Clock className="h-8 w-8 text-slate-400 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Erros Recentes</CardTitle>
          <CardDescription>Últimas falhas registradas na integração</CardDescription>
        </CardHeader>
        <CardContent>
          {recentErrors.length === 0 ? (
            <div className="text-center py-8 text-slate-500 bg-slate-50 rounded border border-dashed">
              Nenhum erro recente registrado. Tudo operando normalmente.
            </div>
          ) : (
            <div className="space-y-4">
              {recentErrors.map((error, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3 border rounded-lg bg-red-50 border-red-100">
                  <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-red-800">{error.mensagem_erro}</p>
                    <p className="text-xs text-red-600 mt-1">{new Date(error.data_sincronizacao).toLocaleString()}</p>
                    {error.detalhes && (
                      <pre className="mt-2 text-[10px] bg-white p-2 rounded border border-red-100 overflow-auto max-w-xl">
                        {JSON.stringify(error.detalhes, null, 2)}
                      </pre>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}