
import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Wallet, TrendingDown, PiggyBank, AlertTriangle, Percent, Activity, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useCreditData } from '@/hooks/useCreditData';
import { CREDIT_CTA_ROUTES, getMissingDataRoute } from '@/services/creditCtaRoutes';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

const MetricCard = ({ label, value, icon: Icon, colorClass, suffix = '', warning }) => (
  <Card className={cn(
      "bg-slate-800/50 border-slate-700/50 p-5 flex flex-col items-center justify-center text-center gap-2 hover:bg-slate-800/80 transition-all duration-300 group hover:scale-[1.02]",
      warning && "border-red-500/30 bg-red-900/10"
  )}>
    <div className={cn(
        "p-3 rounded-xl bg-opacity-10 mb-2 transition-transform group-hover:rotate-6",
        colorClass.replace('text-', 'bg-'), 
        colorClass
    )}>
      <Icon className="w-6 h-6" />
    </div>
    <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">{label}</p>
    <p className={cn("text-2xl font-bold text-white", warning && "text-red-400")}>
      {typeof value === 'number' 
        ? value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
        : value
      }
      {suffix && <span className="text-sm text-slate-500 ml-1 font-normal">{suffix}</span>}
    </p>
  </Card>
);

export default function CreditStep2() {
  const navigate = useNavigate();
  const { finances, missingData, hasCompleteData, loading } = useCreditData();
  
  if (loading) return <div className="text-center py-20 text-slate-400">Analisando suas finanças...</div>;

  const commitmentLevel = finances.currentDti > 40 ? 'Alto' : finances.currentDti > 20 ? 'Médio' : 'Saudável';
  const commitmentColor = finances.currentDti > 40 ? 'text-red-400' : finances.currentDti > 20 ? 'text-yellow-400' : 'text-green-400';

  const getRouteLabel = (id) => {
      switch(id) {
          case 'incomes': return 'Jornada R1 → Entendendo Você';
          case 'debts': return 'Plano Financeiro → Finanças Pessoais';
          case 'investments': return 'Jornada R1 → Seus Investimentos';
          case 'finances': return 'Plano Financeiro → Finanças Pessoais';
          default: return 'Atualizar Dados';
      }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500 max-w-6xl mx-auto pb-10">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white mb-2">Sua Capacidade de Pagamento</h2>
        <p className="text-slate-400">Analisamos suas finanças para sugerir parcelas que cabem no seu bolso.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <MetricCard 
          label="Renda Mensal Estimada" 
          value={finances.monthlyIncome} 
          icon={Wallet} 
          colorClass="text-green-400" 
        />
        <MetricCard 
          label="Gastos Mensais" 
          value={finances.monthlyExpenses} 
          icon={TrendingDown} 
          colorClass="text-orange-400" 
        />
        <MetricCard 
          label="Dívidas Atuais (Total)" 
          value={finances.totalDebts} 
          icon={AlertTriangle} 
          colorClass="text-red-400" 
        />
        <MetricCard 
          label="Folga de Caixa Mensal" 
          value={finances.netMargin} 
          icon={PiggyBank} 
          colorClass={finances.netMargin < 0 ? "text-red-400" : "text-blue-400"}
          warning={finances.netMargin < 0}
        />
        <MetricCard 
          label="DTI Atual" 
          value={finances.currentDti.toFixed(1) + '%'} 
          icon={Percent} 
          colorClass="text-purple-400" 
        />
         <Card className="bg-slate-800/50 border-slate-700/50 p-5 flex flex-col items-center justify-center text-center gap-2">
            <div className={`p-3 rounded-xl bg-opacity-10 bg-slate-500 text-slate-400 mb-2`}>
               <Activity className="w-6 h-6" />
            </div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Comprometimento</p>
            <p className={`text-2xl font-bold ${commitmentColor}`}>
               {commitmentLevel}
            </p>
         </Card>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-yellow-500" /> Itens Pendentes
        </h3>
        
        {missingData.length === 0 ? (
             <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-6 flex items-center gap-4">
                <div className="p-3 bg-green-500/20 rounded-full">
                    <CheckCircle2 className="w-6 h-6 text-green-400" />
                </div>
                <div>
                    <h4 className="font-bold text-green-100">Perfil Completo</h4>
                    <p className="text-green-200/70 text-sm">Seus dados financeiros estão atualizados para a análise.</p>
                </div>
             </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {missingData.map((item) => (
                    <div key={item.id} className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all hover:bg-yellow-500/15">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2">
                                <span className="bg-yellow-500/20 text-yellow-300 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide">
                                    Pendente
                                </span>
                                <h4 className="font-bold text-white text-lg">{item.label}</h4>
                            </div>
                            <p className="text-sm text-slate-400 flex items-center gap-1.5">
                                <ArrowRight className="w-3 h-3" />
                                {getRouteLabel(item.id)}
                            </p>
                        </div>
                        <Button 
                            onClick={() => navigate(getMissingDataRoute(item.id))}
                            className="bg-yellow-600 hover:bg-yellow-500 text-white font-medium w-full sm:w-auto shadow-lg shadow-yellow-900/20"
                        >
                            Completar <ArrowRight className="ml-2 w-4 h-4" />
                        </Button>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
}
