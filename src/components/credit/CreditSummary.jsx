
import React, { useState } from 'react';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { useCreditData } from '@/hooks/useCreditData';
import { CREDIT_CTA_ROUTES } from '@/services/creditCtaRoutes';
import { 
  TrendingDown, 
  AlertCircle, 
  Wallet, 
  ArrowRight,
  ShieldCheck,
  Building,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Landmark,
  User,
  PieChart
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function CreditSummary({ preferences, selectedGuarantees }) {
  const navigate = useNavigate();
  const { finances, investments, properties, missingData, hasCompleteData, loading } = useCreditData();
  const [openCtaMenu, setOpenCtaMenu] = useState(false);
  
  const amount = parseFloat(preferences.amount || 0);
  const term = parseInt(preferences.term || 24);
  
  // Simple estimation logic for display before route selection
  // Base rate assumption
  const baseRate = selectedGuarantees.length > 0 ? 0.99 : 1.49; 
  const estimatedInstallment = amount * (baseRate/100) / (1 - Math.pow(1 + baseRate/100, -term));
  const totalCost = estimatedInstallment * term;

  // Post-credit calculation
  const newDebtService = finances.estimatedMonthlyDebtService + estimatedInstallment;
  const postCreditDti = finances.monthlyIncome > 0 ? (newDebtService / finances.monthlyIncome) * 100 : 0;
  const isHighRisk = postCreditDti > 60;
  const hasNegativeMargin = (finances.netMargin - estimatedInstallment) < 0;

  if (loading) return <div className="p-6 text-slate-400">Carregando dados...</div>;

  return (
    <div className="h-full p-6 bg-slate-900/50 border-l border-slate-800/50 overflow-y-auto custom-scrollbar flex flex-col">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-1">
          <TrendingDown className="w-5 h-5 text-cyan-400" /> Resumo da Simulação
        </h3>
        <p className="text-xs text-slate-500">Baseado nas suas preferências e dados</p>
      </div>

      <div className="space-y-6 flex-1">
        {/* KPI Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2 bg-white/5 rounded-lg p-3 border border-white/10">
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Valor Solicitado</p>
            <p className="text-2xl font-bold text-white">
              {amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </p>
          </div>
          
          <div className="bg-white/5 rounded-lg p-3 border border-white/10">
             <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Prazo</p>
             <p className="text-lg font-bold text-white">{term} meses</p>
          </div>
          <div className="bg-white/5 rounded-lg p-3 border border-white/10">
             <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Taxa Est.</p>
             <p className="text-lg font-bold text-green-400">{baseRate}% a.m.</p>
          </div>
        </div>

        <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800/80 shadow-inner">
           <div className="flex justify-between items-end mb-1">
             <span className="text-xs text-slate-400">Parcela Estimada</span>
             <span className="text-xs text-slate-500">mensal</span>
           </div>
           <p className="text-2xl font-bold text-cyan-400">
             {estimatedInstallment.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
           </p>
           <div className="mt-2 pt-2 border-t border-slate-800/50 flex justify-between items-center">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Custo Total</span>
              <span className="text-sm font-medium text-slate-300">
                {totalCost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </span>
           </div>
        </div>

        <Separator className="bg-slate-800" />

        {/* Finanças Pessoais Context */}
        <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
               <Wallet className="w-3 h-3" /> Sua Capacidade
            </h4>
            
            <div className="space-y-2">
                <div className="flex justify-between text-sm">
                   <span className="text-slate-500">Renda Mensal</span>
                   <span className="text-slate-200 font-medium">
                      {finances.monthlyIncome.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                   </span>
                </div>
                <div className="flex justify-between text-sm">
                   <span className="text-slate-500">Gastos + Dívidas</span>
                   <span className="text-slate-200 font-medium">
                      {(finances.monthlyExpenses + finances.estimatedMonthlyDebtService).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                   </span>
                </div>
                
                {/* Dynamic Analysis Rows */}
                <div className="flex justify-between text-sm pt-1">
                   <span className="text-slate-500">DTI Pós-Crédito</span>
                   <span className={cn(
                       "font-bold",
                       isHighRisk ? "text-red-400" : "text-green-400"
                   )}>
                      {postCreditDti.toFixed(1)}% {isHighRisk && "⚠️"}
                   </span>
                </div>
                
                <div className="flex justify-between text-sm">
                   <span className="text-slate-500">Folga de Caixa</span>
                   <span className={cn(
                       "font-bold",
                       hasNegativeMargin ? "text-red-400" : "text-blue-400"
                   )}>
                      {(finances.netMargin - estimatedInstallment).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                   </span>
                </div>
            </div>
        </div>

        {/* Assets Summary */}
        {(investments.total > 0 || properties.total > 0) && (
            <div className="grid grid-cols-2 gap-2 mt-2">
                {investments.total > 0 && (
                    <div className="bg-blue-900/10 border border-blue-500/20 p-2 rounded flex flex-col items-center text-center">
                        <ShieldCheck className="w-4 h-4 text-blue-400 mb-1" />
                        <span className="text-[10px] text-blue-300 uppercase">Investimentos</span>
                        <span className="text-xs font-bold text-white">
                            {investments.total.toLocaleString('pt-BR', { compactDisplay: 'short', notation: 'compact', style: 'currency', currency: 'BRL' })}
                        </span>
                    </div>
                )}
                {properties.total > 0 && (
                    <div className="bg-purple-900/10 border border-purple-500/20 p-2 rounded flex flex-col items-center text-center">
                        <Building className="w-4 h-4 text-purple-400 mb-1" />
                        <span className="text-[10px] text-purple-300 uppercase">Imóveis</span>
                        <span className="text-xs font-bold text-white">
                            {properties.total.toLocaleString('pt-BR', { compactDisplay: 'short', notation: 'compact', style: 'currency', currency: 'BRL' })}
                        </span>
                    </div>
                )}
            </div>
        )}

        {/* Alerts Section */}
        <div className="space-y-2 mt-auto">
            {!hasCompleteData && missingData.length > 0 && (
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
                   <div className="flex gap-2 items-start justify-between">
                      <div className="flex gap-2 items-start">
                          <AlertTriangle className="w-4 h-4 text-yellow-500 shrink-0 mt-0.5" />
                          <div>
                              <p className="text-xs text-yellow-200 font-bold mb-0.5">Dados incompletos</p>
                              <p className="text-[10px] text-yellow-200/70 leading-tight">Complete seu perfil para melhores taxas</p>
                          </div>
                      </div>
                      
                      <DropdownMenu open={openCtaMenu} onOpenChange={setOpenCtaMenu}>
                        <DropdownMenuTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            className="h-8 px-2 text-[10px] text-yellow-400 hover:text-yellow-300 hover:bg-yellow-500/20"
                          >
                             Completar {openCtaMenu ? <ChevronUp className="w-3 h-3 ml-1" /> : <ChevronDown className="w-3 h-3 ml-1" />}
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-64 bg-slate-900 border-slate-700 text-slate-200">
                          <DropdownMenuLabel className="text-xs text-slate-400">O que deseja completar?</DropdownMenuLabel>
                          <DropdownMenuSeparator className="bg-slate-800" />
                          
                          <DropdownMenuItem 
                            className="cursor-pointer hover:bg-slate-800 focus:bg-slate-800 gap-2 p-3"
                            onClick={() => navigate(CREDIT_CTA_ROUTES.financasPessoais)}
                          >
                            <div className="p-1.5 bg-blue-500/10 rounded text-blue-400"><PieChart className="w-4 h-4" /></div>
                            <div>
                                <div className="font-medium text-xs text-white">Plano Financeiro</div>
                                <div className="text-[10px] text-slate-400">Receitas, gastos, dívidas</div>
                            </div>
                          </DropdownMenuItem>

                          <DropdownMenuItem 
                            className="cursor-pointer hover:bg-slate-800 focus:bg-slate-800 gap-2 p-3"
                            onClick={() => navigate(CREDIT_CTA_ROUTES.entendendoVoce)}
                          >
                             <div className="p-1.5 bg-cyan-500/10 rounded text-cyan-400"><User className="w-4 h-4" /></div>
                             <div>
                                <div className="font-medium text-xs text-white">Entendendo Você</div>
                                <div className="text-[10px] text-slate-400">Renda, profissão, dependentes</div>
                             </div>
                          </DropdownMenuItem>

                          <DropdownMenuItem 
                            className="cursor-pointer hover:bg-slate-800 focus:bg-slate-800 gap-2 p-3"
                            onClick={() => navigate(CREDIT_CTA_ROUTES.investimentosR1)}
                          >
                             <div className="p-1.5 bg-purple-500/10 rounded text-purple-400"><Landmark className="w-4 h-4" /></div>
                             <div>
                                <div className="font-medium text-xs text-white">Seus Investimentos</div>
                                <div className="text-[10px] text-slate-400">Patrimônio, imóveis, negócios</div>
                             </div>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                   </div>
                </div>
            )}
            
            {hasNegativeMargin && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 flex gap-2 items-start">
                   <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                   <p className="text-xs text-red-200">
                      Atenção: A parcela estimada compromete sua folga de caixa atual. Considere aumentar o prazo.
                   </p>
                </div>
            )}

            {selectedGuarantees.length > 0 && (
               <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3 flex gap-2 items-start">
                  <ShieldCheck className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-green-200">
                     Garantia aplicada: Taxa reduzida em 30% nesta simulação.
                  </p>
               </div>
            )}
        </div>

      </div>
    </div>
  );
}
