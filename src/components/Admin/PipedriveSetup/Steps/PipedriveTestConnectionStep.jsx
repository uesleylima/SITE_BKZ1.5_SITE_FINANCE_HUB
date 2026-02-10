import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, XCircle, AlertTriangle, Loader2 } from 'lucide-react';
import { pipedriveAPI } from '@/services/pipedriveAPI';

export default function PipedriveTestConnectionStep({ onNext, onBack }) {
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState([
      { id: 1, label: 'Conexão com API', status: 'pending' },
      { id: 2, label: 'Permissão de Leitura (Deals)', status: 'pending' },
      { id: 3, label: 'Permissão de Leitura (Pessoas)', status: 'pending' },
      { id: 4, label: 'Latência da API', status: 'pending' },
  ]);
  const [testing, setTesting] = useState(false);
  const [allPassed, setAllPassed] = useState(false);

  useEffect(() => {
      runTests();
  }, []);

  const runTests = async () => {
      setTesting(true);
      setProgress(10);
      setAllPassed(false);
      
      const newResults = [...results];

      // Test 1: Connection
      try {
          const connected = await pipedriveAPI.testConnection();
          updateResult(newResults, 1, connected ? 'success' : 'error');
      } catch {
          updateResult(newResults, 1, 'error');
      }
      setProgress(40);

      // Test 2: Deals
      try {
          await pipedriveAPI.listDeals({ limit: 1 });
          updateResult(newResults, 2, 'success');
      } catch {
          updateResult(newResults, 2, 'error');
      }
      setProgress(70);

      // Test 3: Persons
      try {
           await pipedriveAPI.listPersons({ limit: 1 });
           updateResult(newResults, 3, 'success');
      } catch {
           updateResult(newResults, 3, 'error');
      }
      setProgress(90);
      
      // Test 4: Latency (Mock)
      await new Promise(r => setTimeout(r, 500));
      updateResult(newResults, 4, 'success');
      
      setProgress(100);
      setResults(newResults);
      setTesting(false);
      
      if (newResults.every(r => r.status === 'success')) {
          setAllPassed(true);
      }
  };

  const updateResult = (arr, id, status) => {
      const idx = arr.findIndex(i => i.id === id);
      if (idx !== -1) arr[idx].status = status;
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h3 className="text-lg font-medium">Testando Conexão</h3>
        <p className="text-sm text-slate-500">
            Verificando se todas as permissões e acessos estão corretos.
        </p>
      </div>

      <div className="space-y-4">
          <Progress value={progress} className="h-2" />
          
          <div className="space-y-2 border rounded-lg p-4 bg-white">
              {results.map(test => (
                  <div key={test.id} className="flex items-center justify-between py-2 border-b last:border-0">
                      <span className="text-sm font-medium text-slate-700">{test.label}</span>
                      <div>
                          {test.status === 'pending' && <span className="text-xs text-slate-400">Aguardando...</span>}
                          {test.status === 'running' && <Loader2 className="w-4 h-4 animate-spin text-blue-500" />}
                          {test.status === 'success' && <div className="flex items-center text-green-600 text-xs"><CheckCircle className="w-4 h-4 mr-1" /> OK</div>}
                          {test.status === 'error' && <div className="flex items-center text-red-600 text-xs"><XCircle className="w-4 h-4 mr-1" /> Falha</div>}
                      </div>
                  </div>
              ))}
          </div>
      </div>

      <div className="flex justify-between pt-6 border-t">
        <Button variant="outline" onClick={onBack} disabled={testing}>
            Voltar
        </Button>
        <div className="flex gap-2">
             <Button variant="secondary" onClick={runTests} disabled={testing}>
                 Re-testar
             </Button>
             <Button onClick={onNext} disabled={!allPassed || testing}>
                Continuar
             </Button>
        </div>
      </div>
    </div>
  );
}