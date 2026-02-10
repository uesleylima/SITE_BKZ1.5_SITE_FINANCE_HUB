import React from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Helmet } from 'react-helmet';
import ComecaPorAquiReorganized from '@/components/ComecaPorAqui/ComecaPorAquiReorganized';
import { Card, CardContent } from '@/components/ui/card';

const PrimeirosPassos = () => {
  return (
    <DashboardLayout>
      <Helmet>
        <title>Começa por aqui | Sistema Financeiro</title>
        <meta name="description" content="Inicie sua jornada financeira com os primeiros passos essenciais." />
      </Helmet>

      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="mb-8 text-center md:text-left">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Começa por aqui</h1>
          <p className="text-slate-600">
            Sua jornada para a liberdade financeira começa com estes passos essenciais de investimento, solidez e proteção.
          </p>
        </div>

        <Card className="border-none shadow-none bg-transparent">
          <CardContent className="p-0">
             <ComecaPorAquiReorganized />
          </CardContent>
        </Card>

        {/* Placeholder content for bottom if needed, keeping layout clean */}
        <div className="mt-12 text-center text-sm text-slate-400">
          <p>Selecione uma das opções acima para expandir e ver os detalhes.</p>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default PrimeirosPassos;