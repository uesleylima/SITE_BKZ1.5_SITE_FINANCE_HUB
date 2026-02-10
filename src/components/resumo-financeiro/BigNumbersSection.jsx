import React from 'react';
import { 
  Wallet, 
  TrendingUp, 
  Home, 
  Briefcase, 
  BarChart3, 
  DollarSign
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import GeracaoCaixaWidget from './GeracaoCaixaWidget';
import ProjecaoCaixa12MesesWidget from './ProjecaoCaixa12MesesWidget';
import { useResumoConsolidadoR1 } from '@/hooks/useResumoConsolidadoR1';

export default function BigNumbersSection({ metrics, metricsFallback }) {
  const { user } = useAuth();
  // Canonical source of truth
  const { resumo, loading } = useResumoConsolidadoR1();

  // Determine source of truth with priority:
  // 1. Hook (Canonical persisted data from R1)
  // 2. Fallback props (Legacy data compatibility)
  const data = (() => {
    if (resumo && (resumo.patrimonioTotal > 0 || resumo.updatedAt)) {
      return {
        patrimonioTotal: resumo.patrimonioTotal || 0,
        investimentos: resumo.investimentos || 0,
        liquidez: resumo.liquidez || 0,
        imoveis: resumo.imoveis || 0,
        negocios: resumo.negocios || 0,
        rendaTotalEstimada: resumo.rendaTotalEstimada || 0
      };
    }

    const legacy = metricsFallback || metrics || {};
    return {
      patrimonioTotal: legacy.totalEquity || 0,
      investimentos: legacy.investmentsTotal || 0,
      liquidez: legacy.liquidityTotal || 0,
      imoveis: legacy.realEstateTotal || 0,
      negocios: legacy.businessTotal || 0,
      rendaTotalEstimada: legacy.monthlyIncome || 0
    };
  })();

  const formatCurrency = (val) => {
    if (val === undefined || val === null || isNaN(val)) return "R$ 0,00";
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  // Order: Patrimônio Total, Investimentos, Liquidez, Imóveis, Negócios, Renda Total Estimada
  const cards = [
    {
      label: "Patrimônio Total",
      valor: data.patrimonioTotal,
      icon: Wallet,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-100"
    },
    {
      label: "Investimentos",
      valor: data.investimentos,
      icon: TrendingUp,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      borderColor: "border-purple-100"
    },
    {
      label: "Liquidez",
      valor: data.liquidez,
      icon: DollarSign,
      color: "text-amber-600",
      bgColor: "bg-amber-50",
      borderColor: "border-amber-100"
    },
    {
      label: "Imóveis",
      valor: data.imoveis,
      icon: Home,
      color: "text-indigo-600",
      bgColor: "bg-indigo-50",
      borderColor: "border-indigo-100"
    },
    {
      label: "Negócios",
      valor: data.negocios,
      icon: Briefcase,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
      borderColor: "border-emerald-100"
    },
    {
      label: "Renda Mensal Est.",
      valor: data.rendaTotalEstimada,
      icon: BarChart3,
      color: "text-cyan-600",
      bgColor: "bg-cyan-50",
      borderColor: "border-cyan-100"
    }
  ];

  return (
    <div className="space-y-8">
      {/* Cards Principais */}
      <div className="space-y-2">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {cards.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <Card key={index} className={cn("border transition-all duration-300 hover:shadow-md", item.borderColor)}>
                <CardContent className="p-5 flex flex-col justify-between h-full min-h-[140px]">
                  <div className="flex justify-between items-start mb-2">
                    <div className={cn("p-2.5 rounded-xl", item.bgColor)}>
                      <IconComponent className={cn("w-5 h-5", item.color)} />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{item.label}</p>
                    <h3 className="text-lg font-bold text-slate-900 tracking-tight leading-tight tabular-nums" title={formatCurrency(item.valor)}>
                      {loading ? "..." : formatCurrency(item.valor)}
                    </h3>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Divisor Visual */}
      <div className="relative py-2">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <div className="w-full border-t border-slate-200"></div>
        </div>
        <div className="relative flex justify-center">
          <span className="bg-slate-50 px-3 text-xs font-medium text-slate-500 uppercase tracking-wider">
            Fluxo de Caixa
          </span>
        </div>
      </div>

      {/* Widget de Geração de Caixa e Projeção */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          <div className="h-full min-h-[140px]">
             <GeracaoCaixaWidget userId={user?.id} />
          </div>
          <div className="h-full min-h-[140px]">
             <ProjecaoCaixa12MesesWidget userId={user?.id} />
          </div>
      </div>
    </div>
  );
}