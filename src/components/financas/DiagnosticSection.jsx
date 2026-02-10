import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

// COMPONENTE DEPRECIADO - NÃO UTILIZAR
// SUBSTITUÍDO POR: src/components/financas/FinancasPessoaisGrid.jsx
// MANTER APENAS COMO REFERÊNCIA DE HISTÓRICO SE NECESSÁRIO

const DiagnosticSection = () => {
  return (
    <Card className="border-dashed border-2 border-red-200 bg-red-50">
      <CardContent className="p-6 text-center">
        <h3 className="text-lg font-bold text-red-700">Componente Depreciado</h3>
        <p className="text-red-600">
            Este componente (DiagnosticSection) foi substituído pelo novo Grid de Finanças Pessoais.
            Por favor, utilize o componente <strong>FinancasPessoaisGrid</strong>.
        </p>
      </CardContent>
    </Card>
  );
};

export default DiagnosticSection;