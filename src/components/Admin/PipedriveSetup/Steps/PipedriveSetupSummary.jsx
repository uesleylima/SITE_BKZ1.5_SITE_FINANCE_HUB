import React from 'react';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';

export default function PipedriveSetupSummary({ onFinish }) {
  return (
    <div className="text-center space-y-6 py-8">
      <div className="flex justify-center">
          <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
      </div>
      
      <div className="space-y-2">
          <h3 className="text-2xl font-bold text-slate-900">Configuração Concluída!</h3>
          <p className="text-slate-500 max-w-sm mx-auto">
              O Pipedrive foi conectado com sucesso. A sincronização de dados está rodando em segundo plano.
          </p>
      </div>

      <div className="pt-4">
          <Button size="lg" onClick={onFinish} className="w-full max-w-xs">
              Ir para Dashboard
          </Button>
      </div>
    </div>
  );
}