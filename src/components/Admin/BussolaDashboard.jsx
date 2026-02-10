
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { BarChart3, TrendingUp, AlertCircle, FileText, Zap, Settings } from 'lucide-react';
import BussolaKPIs from './BussolaKPIs';
import BussolaAnalytics from './BussolaAnalytics';
import BussolaReports from './BussolaReports';
import BussolaAlerts from './BussolaAlerts';
import BussolaAutomation from './BussolaAutomation';
import { adminAnalyticsService } from '@/services/adminAnalyticsService';
import { Button } from '@/components/ui/button';
import { useEffectLog } from '@/hooks/useEffectLog';

export default function BussolaDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [kpis, setKpis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Task 4: Cleanup pattern
  const isMounted = useRef(true);

  // Task 10: Performance Monitoring
  useEffectLog('BussolaDashboard', [activeTab], 'ActiveTab Change');

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  // Task 2 & 3: Memoize function to prevent infinite loops if added to deps
  const loadDashboardData = useCallback(async () => {
    try {
      if (isMounted.current) setLoading(true);
      
      // Task 5: Consolidation is tricky with async, but we ensure we don't set error/loading disjointly
      const data = await adminAnalyticsService.calculateKPIs();
      
      if (isMounted.current) {
        setKpis(data);
        setError(null); // Clear any previous errors
      }
    } catch (err) {
      console.error('Erro ao carregar dashboard:', err);
      if (isMounted.current) {
        setError(err.message);
      }
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  }, []); // No external dependencies

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const tabs = [
    { id: 'overview', label: 'Visão Geral', icon: BarChart3 },
    { id: 'analytics', label: 'Análises', icon: TrendingUp },
    { id: 'reports', label: 'Relatórios', icon: FileText },
    { id: 'alerts', label: 'Alertas', icon: AlertCircle },
    { id: 'automation', label: 'Automação', icon: Zap },
    { id: 'settings', label: 'Configurações', icon: Settings }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-500">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-900 font-semibold">Erro ao carregar dashboard</p>
        <p className="text-red-700 text-sm mt-2">{error}</p>
        <Button onClick={loadDashboardData} className="mt-4" variant="outline">Tentar novamente</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Area */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl text-white p-8 shadow-lg">
        <div className="max-w-4xl">
          <h1 className="text-3xl font-bold mb-2">Dashboard Bussola Investidor</h1>
          <p className="text-blue-100 opacity-90 text-lg">Análises avançadas, gráficos interativos e automação inteligente para otimizar suas decisões.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 -mx-6 px-6 backdrop-blur-sm bg-white/90 dark:bg-slate-950/90">
        <div className="flex gap-2 overflow-x-auto pb-1 pt-2 custom-scrollbar">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-3 font-medium text-sm border-b-2 transition-all whitespace-nowrap flex items-center gap-2 rounded-t-lg ${
                    isActive
                      ? 'border-blue-600 text-blue-600 bg-blue-50/50 dark:bg-blue-900/20 dark:text-blue-400'
                      : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50 dark:hover:bg-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`} />
                  {tab.label}
                </button>
              );
            })}
        </div>
      </div>

      {/* Content */}
      <div className="py-4 min-h-[500px]">
        {activeTab === 'overview' && <BussolaKPIs kpis={kpis} onRefresh={loadDashboardData} />}
        {activeTab === 'analytics' && <BussolaAnalytics />}
        {activeTab === 'reports' && <BussolaReports />}
        {activeTab === 'alerts' && <BussolaAlerts />}
        {activeTab === 'automation' && <BussolaAutomation />}
        {activeTab === 'settings' && (
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-8 text-center py-20">
            <Settings className="w-16 h-16 text-slate-200 dark:text-slate-700 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Configurações do Dashboard</h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto">
               Em breve você poderá personalizar widgets, definir metas de KPI e ajustar parâmetros de sensibilidade dos alertas aqui.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
