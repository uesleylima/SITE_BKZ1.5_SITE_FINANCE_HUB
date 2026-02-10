import React from 'react';
import { Button } from '@/components/ui/button';
import FieldMappingUI from '@/components/Admin/Pipedrive/FieldMappingUI'; 
// Reusing the existing component for consistency
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info } from 'lucide-react';

export default function PipedriveFieldMappingStep({ onNext, onBack }) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h3 className="text-lg font-medium">Mapeamento de Campos</h3>
        <p className="text-sm text-slate-500">
            Defina como os dados do sistema correspondem aos campos do Pipedrive.
        </p>
      </div>

      <Alert className="bg-blue-50 border-blue-100 text-blue-800">
          <Info className="h-4 w-4" />
          <AlertDescription>
              O mapeamento padrão já foi aplicado. Revise e personalize se necessário.
          </AlertDescription>
      </Alert>

      <div className="border rounded-lg p-4 bg-white max-h-[400px] overflow-auto">
         <FieldMappingUI />
      </div>

      <div className="flex justify-between pt-6 border-t">
        <Button variant="outline" onClick={onBack}>
            Voltar
        </Button>
        <Button onClick={onNext}>
            Salvar e Continuar
        </Button>
      </div>
    </div>
  );
}