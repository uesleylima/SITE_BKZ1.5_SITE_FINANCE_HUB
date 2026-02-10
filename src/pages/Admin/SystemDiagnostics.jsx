import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  Activity, 
  Database, 
  Server, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  RefreshCw,
  Clock,
  Settings,
  Shield,
  Briefcase,
  User,
  LayoutDashboard
} from 'lucide-react';
import AdminTopBar from '@/components/Admin/AdminTopBar';
import { supabase } from '@/lib/customSupabaseClient';

export default function SystemDiagnostics() {
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState(null);

  const modules = [
    { id: 'db', name: 'Banco de Dados', icon: Database, table: 'usuarios' },
    { id: 'admin', name: 'Painel Admin', icon: LayoutDashboard, table: 'admin_users' },
    { id: 'settings', name: 'Configurações', icon: Settings, table: 'configuracoes_site' },
    { id: 'finance', name: 'Diagnóstico Fin.', icon: Activity, table: 'diagnosticos_financeiros' },
    { id: 'profile', name: 'Perfil Cliente', icon: User, table: 'clientes_safras' },
    { id: 'bkz', name: 'Área BKZ', icon: Shield, table: 'solicitacoes_rapidas' },
    { id: 'pipedrive', name: 'Pipedrive API', icon: RefreshCw, checkType: 'api' },
  ];

  const runDiagnostics = async () => {
    setRunning(true);
    setProgress(0);
    setResults({});

    const newResults = {};
    const step = 100 / modules.length;

    for (let i = 0; i < modules.length; i++) {
      const mod = modules[i];
      
      // Simulate checking delay
      await new Promise(r => setTimeout(r, 600));

      try {
        let status = 'ok';
        let message = 'Operacional';

        if (mod.checkType === 'api') {
            // Check Pipedrive Config
            const { data: config } = await supabase.from('integracao_pipedrive').select('*').single();
            if (!config || !config.api_key) {
                status = 'warning';
                message = 'API Key não configurada';
            } else {
                status = 'ok';
                message = 'Conexão Configurada';
            }
        } else {
            // Check Table Access
            const { count, error } = await supabase.from(mod.table).select('*', { count: 'exact', head: true });
            if (error) {
                status = 'error';
                message = `Erro: ${error.message}`;
            } else {
                message = `${count || 0} registros encontrados`;
            }
        }

        newResults[mod.id] = { status, message };
        setResults({...newResults});
        setProgress((i + 1) * step);
      } catch (e) {
        newResults[mod.id] = { status: 'error', message: 'Falha crítica no teste' };
        setResults({...newResults});
      }
    }

    setRunning(false);
    setProgress(100);
  };

  const getStatusColor = (status) => {
      switch(status) {
          case 'ok': return 'text-green-500 bg-green-50';
          case 'warning': return 'text-amber-500 bg-amber-50';
          case 'error': return 'text-red-500 bg-red-50';
          default: return 'text-slate-400 bg-slate-50';
      }
  };

  const getStatusIcon = (status) => {
      switch(status) {
          case 'ok': return CheckCircle;
          case 'warning': return AlertTriangle;
          case 'error': return XCircle;
          default: return Clock;
      }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <AdminTopBar 
        title="Diagnóstico do Sistema" 
        breadcrumbs={[{ label: 'Admin', path: '/admin' }, { label: 'Diagnóstico' }]} 
      />
      
      <div className="p-8 admin-container-lg">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
           <div>
              <h1 className="text-3xl font-bold text-slate-900">Saúde da Plataforma</h1>
              <p className="text-slate-500">Verifique a integridade das conexões e banco de dados.</p>
           </div>
           <Button size="lg" onClick={runDiagnostics} disabled={running} className={running ? 'opacity-80' : ''}>
              {running ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Activity className="w-4 h-4 mr-2" />}
              {running ? 'Executando Diagnóstico...' : 'Iniciar Diagnóstico Completo'}
           </Button>
        </div>

        {running && (
            <Card className="border-blue-100 bg-blue-50/50">
                <CardContent className="pt-6">
                    <div className="flex justify-between text-sm text-blue-700 mb-2 font-medium">
                        <span>Progresso da verificação</span>
                        <span>{Math.round(progress)}%</span>
                    </div>
                    <Progress value={progress} className="h-2 bg-blue-100" indicatorClassName="bg-blue-600" />
                </CardContent>
            </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {modules.map((mod) => {
               const result = results ? results[mod.id] : null;
               const StatusIcon = result ? getStatusIcon(result.status) : Server;
               const statusColor = result ? getStatusColor(result.status) : 'text-slate-400 bg-slate-100';

               return (
                   <Card key={mod.id} className={`transition-all duration-300 ${result?.status === 'error' ? 'border-red-200 shadow-red-50' : ''}`}>
                       <CardHeader className="pb-3">
                           <div className="flex justify-between items-start">
                               <div className={`p-2 rounded-lg ${statusColor}`}>
                                   <mod.icon className="w-6 h-6" />
                               </div>
                               {result && (
                                   <Badge variant="outline" className={`${result.status === 'ok' ? 'bg-green-50 text-green-700 border-green-200' : result.status === 'warning' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                                       {result.status === 'ok' ? 'Online' : result.status === 'warning' ? 'Atenção' : 'Erro'}
                                   </Badge>
                               )}
                           </div>
                           <CardTitle className="mt-4 text-lg">{mod.name}</CardTitle>
                           <CardDescription>Verificação: {mod.table || 'API Externa'}</CardDescription>
                       </CardHeader>
                       <CardContent>
                           {result ? (
                               <div className="flex items-center gap-2 text-sm font-medium">
                                   <StatusIcon className={`w-4 h-4 ${result.status === 'ok' ? 'text-green-600' : result.status === 'warning' ? 'text-amber-600' : 'text-red-600'}`} />
                                   <span className="text-slate-700">{result.message}</span>
                               </div>
                           ) : (
                               <div className="text-sm text-slate-400 italic">Aguardando execução...</div>
                           )}
                       </CardContent>
                   </Card>
               );
           })}
        </div>

        {results && !running && (
            <Alert className="bg-slate-900 text-white border-slate-800">
                <CheckCircle className="h-4 w-4 text-green-400" />
                <AlertTitle>Diagnóstico Finalizado</AlertTitle>
                <AlertDescription>
                    Todos os módulos foram verificados. Se houver erros, contate o suporte técnico.
                </AlertDescription>
            </Alert>
        )}
      </div>
    </div>
  );
}