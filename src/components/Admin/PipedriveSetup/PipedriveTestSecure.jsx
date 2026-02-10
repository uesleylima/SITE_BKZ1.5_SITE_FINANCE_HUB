import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
    ShieldCheck, 
    AlertTriangle, 
    CheckCircle2, 
    XCircle, 
    Loader2, 
    Eye, 
    EyeOff, 
    PlayCircle,
    Server,
    Users,
    Briefcase,
    Settings
} from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { tokenValidator } from '@/utils/tokenValidator';

export default function PipedriveTestSecure() {
  const [token, setToken] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState([]);
  const [summary, setSummary] = useState(null);

  const tests = [
      { id: 'connection', name: 'Conexão Básica', icon: Server, desc: 'Valida autenticação' },
      { id: 'permissions', name: 'Permissões', icon: ShieldCheck, desc: 'Verifica acesso de leitura' },
      { id: 'deals', name: 'Acesso a Negócios', icon: Briefcase, desc: 'Lista Deals' },
      { id: 'persons', name: 'Acesso a Pessoas', icon: Users, desc: 'Lista Persons' },
      { id: 'pipelines', name: 'Pipelines', icon: Settings, desc: 'Configuração de funis' },
  ];

  const runTests = async () => {
      // 1. Validate Input
      const validation = tokenValidator.validateToken(token);
      if (!validation.isValid) {
          setSummary({ status: 'error', message: validation.error });
          return;
      }

      setIsRunning(true);
      setResults([]);
      setSummary(null);
      setProgress(5);

      let passedCount = 0;
      const newResults = [];

      try {
          // Run tests sequentially
          for (let i = 0; i < tests.length; i++) {
              const test = tests[i];
              const result = await runSingleTest(test.id, token);
              
              newResults.push({
                  ...test,
                  ...result
              });
              setResults([...newResults]);
              
              if (result.success) passedCount++;
              
              setProgress(((i + 1) / tests.length) * 100);
          }

          setSummary({
              status: passedCount === tests.length ? 'success' : 'warning',
              message: `${passedCount} de ${tests.length} testes passaram.`,
              passed: passedCount,
              total: tests.length
          });

      } catch (err) {
          setSummary({ status: 'error', message: 'Erro crítico ao executar testes.' });
      } finally {
          setIsRunning(false);
          // Security: Option to auto-clear token could be added here
      }
  };

  const runSingleTest = async (testType, apiToken) => {
      try {
          const { data, error } = await supabase.functions.invoke('pipedrive-test-proxy', {
              body: { token: apiToken, testType }
          });

          if (error) throw error;
          
          return {
              success: data.success,
              duration: data.duration,
              error: data.error,
              details: data.success ? 'OK' : data.error
          };
      } catch (e) {
          return {
              success: false,
              duration: 0,
              error: e.message,
              details: 'Falha na requisição'
          };
      }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
          <CardHeader>
              <div className="flex items-center gap-2">
                  <ShieldCheck className="w-8 h-8 text-blue-600" />
                  <div>
                      <CardTitle>Teste Seguro Pipedrive</CardTitle>
                      <CardDescription>
                          Valide sua API Key em um ambiente isolado. O token é processado apenas em memória e criptografado em trânsito.
                      </CardDescription>
                  </div>
              </div>
          </CardHeader>
          <CardContent className="space-y-6">
              {/* Token Input Section */}
              <div className="space-y-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <Label htmlFor="token">API Token do Pipedrive</Label>
                  <div className="flex gap-2">
                      <div className="relative flex-1">
                          <Input 
                              id="token"
                              type={showToken ? "text" : "password"}
                              value={token}
                              onChange={(e) => setToken(e.target.value)}
                              placeholder="Cole seu token aqui (ex: 43a7...)"
                              className="pr-10 font-mono"
                          />
                          <button
                              type="button"
                              onClick={() => setShowToken(!showToken)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                          >
                              {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                      </div>
                      <Button 
                          onClick={runTests} 
                          disabled={isRunning || !token}
                          className="min-w-[140px]"
                      >
                          {isRunning ? (
                              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Testando...</>
                          ) : (
                              <><PlayCircle className="w-4 h-4 mr-2" /> Executar Testes</>
                          )}
                      </Button>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                      <ShieldCheck className="w-3 h-3" />
                      <span>Seu token não será salvo no navegador nem no banco de dados durante este teste.</span>
                  </div>
              </div>

              {/* Progress Bar */}
              {isRunning && (
                  <div className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-500">
                          <span>Executando diagnósticos...</span>
                          <span>{Math.round(progress)}%</span>
                      </div>
                      <Progress value={progress} className="h-2" />
                  </div>
              )}

              {/* Summary Alert */}
              {summary && (
                  <Alert variant={summary.status === 'error' ? 'destructive' : summary.status === 'warning' ? 'warning' : 'default'} 
                         className={summary.status === 'success' ? 'border-green-200 bg-green-50 text-green-800' : ''}>
                      {summary.status === 'success' ? <CheckCircle2 className="h-4 w-4" /> : 
                       summary.status === 'warning' ? <AlertTriangle className="h-4 w-4" /> : 
                       <XCircle className="h-4 w-4" />}
                      <AlertTitle>
                          {summary.status === 'success' ? 'Sucesso!' : 
                           summary.status === 'warning' ? 'Atenção' : 'Erro'}
                      </AlertTitle>
                      <AlertDescription>
                          {summary.message}
                      </AlertDescription>
                  </Alert>
              )}

              {/* Results List */}
              {results.length > 0 && (
                  <div className="border rounded-md divide-y">
                      {results.map((result) => (
                          <div key={result.id} className="p-4 flex items-center justify-between hover:bg-slate-50">
                              <div className="flex items-center gap-3">
                                  <div className={`p-2 rounded-full ${
                                      result.success ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                                  }`}>
                                      <result.icon className="w-4 h-4" />
                                  </div>
                                  <div>
                                      <p className="font-medium text-sm">{result.name}</p>
                                      <p className="text-xs text-slate-500">{result.desc}</p>
                                  </div>
                              </div>
                              <div className="text-right">
                                  <div className="flex items-center justify-end gap-2 mb-1">
                                      {result.success ? (
                                          <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
                                              Passou
                                          </Badge>
                                      ) : (
                                          <Badge variant="destructive">Falhou</Badge>
                                      )}
                                  </div>
                                  <div className="text-xs text-slate-400 font-mono">
                                      {result.success ? `${result.duration}ms` : result.details}
                                  </div>
                              </div>
                          </div>
                      ))}
                  </div>
              )}
          </CardContent>
      </Card>

      <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-blue-900 mb-2">Por que usar este teste?</h4>
          <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
              <li>Valida se o token está ativo sem precisar salvar no sistema.</li>
              <li>Verifica permissões específicas de escopo (Deals, Pessoas).</li>
              <li>Mede a latência da conexão com a API do Pipedrive.</li>
              <li>Garante que a integração funcionará antes da configuração final.</li>
          </ul>
      </div>
    </div>
  );
}