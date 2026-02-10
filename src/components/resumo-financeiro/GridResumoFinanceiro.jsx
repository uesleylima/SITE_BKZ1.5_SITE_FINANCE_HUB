import React from 'react';
import { useResumoFinanceiroConsolidado } from '@/hooks/useResumoFinanceiroConsolidado';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import CardResumoFinanceiro from './CardResumoFinanceiro';
import GeracaoCaixaWidget from './GeracaoCaixaWidget';
import { Loader2, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function GridResumoFinanceiro() {
  const { data, loading, error } = useResumoFinanceiroConsolidado();
  const { user } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48 w-full">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-500" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive" className="border-red-500/50 bg-red-500/10 text-red-400">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Erro ao carregar dados</AlertTitle>
        <AlertDescription>
          Não foi possível carregar seu resumo financeiro. Por favor, tente novamente mais tarde.
        </AlertDescription>
      </Alert>
    );
  }

  if (!data?.cards?.length) {
    return (
       <div className="flex flex-col items-center justify-center h-48 w-full border border-dashed border-slate-700 rounded-xl bg-slate-800/20 text-slate-400">
          <p>Nenhum dado financeiro encontrado.</p>
       </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 6 Core Financial Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.cards.map((card) => (
          <CardResumoFinanceiro
            key={card.id}
            label={card.label}
            valor={card.valor}
            icon={card.icon}
            color={card.color}
          />
        ))}
      </div>

      {/* Visual Divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-slate-200" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-slate-50 px-2 text-slate-500">Fluxo de Caixa Mensal</span>
        </div>
      </div>

      {/* 7th Card: Geracao Caixa Widget */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
         <div className="md:col-span-2 lg:col-span-1">
             <GeracaoCaixaWidget userId={user?.id} />
         </div>
      </div>
    </div>
  );
}