import React from 'react';
import { Helmet } from 'react-helmet';
import DashboardLayout from '@/components/DashboardLayout';
import FinancasPessoaisGrid from '@/components/financas/FinancasPessoaisGrid';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ClipboardList } from 'lucide-react';

export default function Planejamento() {
  return (
    <DashboardLayout>
      <Helmet>
        <title>Planejamento Financeiro | Orçamento Inteligente</title>
        <meta name="description" content="Organize suas finanças com nosso grid inteligente de orçamento." />
      </Helmet>

      <div className="w-full max-w-[1400px] mx-auto space-y-6">
        <div className="flex flex-col space-y-2">
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <ClipboardList className="w-8 h-8 text-blue-600" />
            Planejamento Financeiro
          </h1>
          <p className="text-slate-500 text-lg">
            Gerencie suas receitas e despesas para visualizar sua geração de caixa em tempo real.
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-1">
          <FinancasPessoaisGrid />
        </div>
      </div>
    </DashboardLayout>
  );
}