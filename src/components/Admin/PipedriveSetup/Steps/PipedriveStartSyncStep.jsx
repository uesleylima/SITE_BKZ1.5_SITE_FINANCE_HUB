import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Rocket, RefreshCw } from 'lucide-react';
import { autoSyncService } from '@/services/autoSync';
import { pipedriveConfigService } from '@/services/pipedriveConfig';
import { useToast } from '@/components/ui/use-toast';

export default function PipedriveStartSyncStep({ onNext, onBack }) {
  const [syncOptions, setSyncOptions] = useState({
      syncExisting: true,
      syncHistory: false,
      autoSync: true
  });
  const [starting, setStarting] = useState(false);
  const { toast } = useToast();

  const handleStart = async () => {
      setStarting(true);
      try {
          // Save final config
          await pipedriveConfigService.saveSyncConfig(syncOptions);
          
          if (syncOptions.syncExisting) {
              // Trigger initial sync in background
              autoSyncService.startFullSync().catch(console.error);
          }
          
          toast({ title: "Configuração concluída e sincronização iniciada!" });
          onNext(); // Go to summary
      } catch (e) {
          toast({ title: "Erro ao salvar configuração", variant: "destructive" });
      } finally {
          setStarting(false);
      }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h3 className="text-lg font-medium">Iniciar Sincronização</h3>
        <p className="text-sm text-slate-500">
            Defina como a sincronização inicial deve se comportar.
        </p>
      </div>

      <Card>
          <CardContent className="pt-6 space-y-4">
              <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="existing" 
                    checked={syncOptions.syncExisting}
                    onCheckedChange={c => setSyncOptions({...syncOptions, syncExisting: c})}
                  />
                  <div className="grid gap-1.5 leading-none">
                      <label htmlFor="existing" className="text-sm font-medium leading-none">
                          Sincronizar dados existentes
                      </label>
                      <p className="text-sm text-slate-500">
                          Envia jornadas e clientes já cadastrados para o Pipedrive.
                      </p>
                  </div>
              </div>
              
              <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="auto" 
                    checked={syncOptions.autoSync}
                    onCheckedChange={c => setSyncOptions({...syncOptions, autoSync: c})}
                  />
                  <div className="grid gap-1.5 leading-none">
                      <label htmlFor="auto" className="text-sm font-medium leading-none">
                          Ativar sincronização automática
                      </label>
                      <p className="text-sm text-slate-500">
                          Mantém os dados atualizados em tempo real (requer Webhook).
                      </p>
                  </div>
              </div>
          </CardContent>
      </Card>

      <div className="flex justify-between pt-6 border-t mt-4">
        <Button variant="outline" onClick={onBack} disabled={starting}>
            Voltar
        </Button>
        <Button onClick={handleStart} disabled={starting} className="bg-green-600 hover:bg-green-700">
            {starting ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : <Rocket className="mr-2 h-4 w-4" />}
            Concluir Setup
        </Button>
      </div>
    </div>
  );
}