import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { ArrowRight, Save, RotateCcw } from 'lucide-react';
import { fieldMappingService } from '@/services/fieldMapping';
import { useToast } from '@/components/ui/use-toast';

export default function FieldMappingUI() {
  const [mapping, setMapping] = useState({});
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const localFields = [
    { id: 'cliente_nome', label: 'Nome do Cliente' },
    { id: 'cliente_email', label: 'Email do Cliente' },
    { id: 'cliente_telefone', label: 'Telefone' },
    { id: 'status', label: 'Status da Jornada' },
    { id: 'fase_atual', label: 'Fase Atual' },
    { id: 'progresso', label: 'Progresso %' }
  ];

  const pipedriveFields = [
    { id: 'person.name', label: 'Pessoa: Nome' },
    { id: 'person.email', label: 'Pessoa: Email' },
    { id: 'person.phone', label: 'Pessoa: Telefone' },
    { id: 'deal.title', label: 'Negócio: Título' },
    { id: 'deal.value', label: 'Negócio: Valor' },
    { id: 'deal.status', label: 'Negócio: Status' },
    { id: 'deal.stage_id', label: 'Negócio: Estágio' }
  ];

  useEffect(() => {
    loadMapping();
  }, []);

  const loadMapping = async () => {
    try {
      const data = await fieldMappingService.getMapping();
      setMapping(data || {});
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = (localId, remoteId) => {
    setMapping(prev => ({ ...prev, [localId]: remoteId }));
  };

  const handleSave = async () => {
    try {
      await fieldMappingService.saveMapping(mapping);
      toast({ title: "Mapeamento salvo com sucesso!" });
    } catch (e) {
      toast({ title: "Erro ao salvar", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Mapeamento de Campos</h3>
        <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={loadMapping}><RotateCcw className="w-4 h-4 mr-2" /> Resetar</Button>
            <Button size="sm" onClick={handleSave}><Save className="w-4 h-4 mr-2" /> Salvar Mapeamento</Button>
        </div>
      </div>

      <div className="grid gap-4">
        {localFields.map((field) => (
          <Card key={field.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
            <div className="w-1/3">
              <span className="font-medium text-slate-700">{field.label}</span>
              <p className="text-xs text-slate-400 font-mono">{field.id}</p>
            </div>
            
            <ArrowRight className="text-slate-300 w-5 h-5" />

            <div className="w-1/3">
              <Select 
                value={mapping[field.id] || ''} 
                onValueChange={(val) => handleUpdate(field.id, val)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecione campo Pipedrive" />
                </SelectTrigger>
                <SelectContent>
                  {pipedriveFields.map(pf => (
                    <SelectItem key={pf.id} value={pf.id}>{pf.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}