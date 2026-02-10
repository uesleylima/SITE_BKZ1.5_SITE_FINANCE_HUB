
import React from 'react';
import { useResumoFinanceiro } from '@/hooks/useResumoFinanceiro';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/utils/currencyFormatter';
import { 
  Wallet, 
  TrendingUp, 
  Landmark, 
  Home, 
  Briefcase, 
  CircleDollarSign 
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ResumoFinanceiroWidget() {
  const { user } = useAuth();
  const { metrics, loading } = useResumoFinanceiro(user?.id);

  const cards = [
    {
      title: "Patrimônio Total",
      value: metrics.patrimonioTotal,
      icon: Wallet,
      color: "text-blue-600",
      bg: "bg-blue-100"
    },
    {
      title: "Investimentos",
      value: metrics.investimentos,
      icon: TrendingUp,
      color: "text-emerald-600",
      bg: "bg-emerald-100"
    },
    {
      title: "Liquidez",
      value: metrics.liquidez,
      icon: Landmark,
      color: "text-indigo-600",
      bg: "bg-indigo-100"
    },
    {
      title: "Imóveis",
      value: metrics.imoveis,
      icon: Home,
      color: "text-amber-600",
      bg: "bg-amber-100"
    },
    {
      title: "Negócios",
      value: metrics.negocios,
      icon: Briefcase,
      color: "text-purple-600",
      bg: "bg-purple-100"
    },
    {
      title: "Renda Estimada",
      value: metrics.rendaTotalEstimada,
      icon: CircleDollarSign,
      color: "text-rose-600",
      bg: "bg-rose-100"
    }
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Skeleton key={i} className="h-32 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">Resumo Financeiro</h2>
        {metrics.fonte === 'local_storage' && (
          <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-full border border-amber-200">
             Dados offline (Backup)
          </span>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Card key={index} className="border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={cn("p-2 rounded-lg", card.bg)}>
                    <Icon className={cn("w-6 h-6", card.color)} />
                  </div>
                  <span className={cn("text-xs font-semibold px-2 py-1 rounded-full bg-slate-50 text-slate-500")}>
                    {card.title}
                  </span>
                </div>
                
                <div className="space-y-1">
                  <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
                    {formatCurrency(card.value)}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Atualizado recentemente
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
