import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Copy, Check } from 'lucide-react';
import { pipedriveConfigService } from '@/services/pipedriveConfig';
import { useToast } from '@/components/ui/use-toast';

export default function PipedriveWebhookStep({ onNext, onBack }) {
  // Assuming a standard supabase function URL pattern. In prod, this should be dynamic.
  const webhookUrl = "https://[project-ref].supabase.co/functions/v1/pipedrive-webhook"; 
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const events = [
      { id: 'deal', label: 'Negócios (Deals)' },
      { id: 'person', label: 'Pessoas (Persons)' },
      { id: 'organization', label: 'Organizações' },
      { id: 'activity', label: 'Atividades' },
  ];
  
  const [selectedEvents, setSelectedEvents] = useState(['deal', 'person']);

  const handleCopy = () => {
      navigator.clipboard.writeText(webhookUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: "URL copiada!" });
  };

  const handleAutoCreate = async () => {
      setLoading(true);
      try {
          // Attempt auto creation via API
          await pipedriveConfigService.createPipedriveWebhook(null, webhookUrl);
          await pipedriveConfigService.saveWebhookConfig(webhookUrl, selectedEvents);
          toast({ title: "Webhook criado com sucesso!" });
          onNext();
      } catch (e) {
          toast({ 
              title: "Erro na criação automática", 
              description: "Tente criar manualmente copiando a URL abaixo.", 
              variant: "destructive" 
          });
      } finally {
          setLoading(false);
      }
  };

  const handleManualNext = async () => {
      await pipedriveConfigService.saveWebhookConfig(webhookUrl, selectedEvents);
      onNext();
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h3 className="text-lg font-medium">Configurar Webhook</h3>
        <p className="text-sm text-slate-500">
            Receba atualizações em tempo real do Pipedrive quando algo mudar.
        </p>
      </div>

      <div className="grid gap-4">
          <Card>
              <CardContent className="pt-6 space-y-4">
                  <div className="space-y-2">
                      <Label>URL do Webhook</Label>
                      <div className="flex gap-2">
                          <Input value={webhookUrl} readOnly className="bg-slate-50 font-mono text-xs" />
                          <Button variant="outline" size="icon" onClick={handleCopy}>
                              {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                          </Button>
                      </div>
                      <p className="text-xs text-slate-400">
                          Configure esta URL no Pipedrive em <strong>Tools & Apps {'>'} Webhooks</strong>.
                      </p>
                  </div>
              </CardContent>
          </Card>

          <div className="space-y-3">
              <Label>Eventos para Monitorar</Label>
              <div className="grid grid-cols-2 gap-4">
                  {events.map(event => (
                      <div key={event.id} className="flex items-center space-x-2">
                          <Checkbox 
                            id={event.id} 
                            checked={selectedEvents.includes(event.id)}
                            onCheckedChange={(checked) => {
                                if (checked) setSelectedEvents([...selectedEvents, event.id]);
                                else setSelectedEvents(selectedEvents.filter(e => e !== event.id));
                            }}
                          />
                          <label htmlFor={event.id} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                            {event.label}
                          </label>
                      </div>
                  ))}
              </div>
          </div>
      </div>

      <div className="flex justify-between pt-6 border-t mt-4">
        <Button variant="outline" onClick={onBack} disabled={loading}>
            Voltar
        </Button>
        <div className="flex gap-2">
             <Button variant="secondary" onClick={handleManualNext} disabled={loading}>
                 Já configurei manualmente
             </Button>
             <Button onClick={handleAutoCreate} disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Criar Automaticamente
             </Button>
        </div>
      </div>
    </div>
  );
}