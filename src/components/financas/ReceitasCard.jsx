
import React, { useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { TrendingUp, DollarSign, HelpCircle } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { formatBRL } from '@/utils/currency';
import { useDiagnosticoReceitas } from '@/hooks/useDiagnosticoReceitas';
import { useReceitasComplementares } from '@/hooks/useReceitasComplementares';
import { Skeleton } from '@/components/ui/skeleton';

export default function ReceitasCard({ onTotalChange, isExpanded = false }) {
  const { 
    receitas: diagReceitas, 
    totals: diagTotals, 
    loading: diagLoading 
  } = useDiagnosticoReceitas();

  const { 
    receitas: compReceitas, 
    total: compTotal, 
    loading: compLoading 
  } = useReceitasComplementares();

  const grandTotal = (diagTotals?.total_geral || 0) + (compTotal || 0);

  useEffect(() => {
    if (onTotalChange) {
      onTotalChange(grandTotal);
    }
  }, [grandTotal, onTotalChange]);

  const categorizedExtras = useMemo(() => {
    if (!compReceitas) return { fixas: [], variaveis: [], extras: [] };
    return {
      fixas: compReceitas.filter(r => ['Fixa', 'fixa'].includes(r.categoria)),
      variaveis: compReceitas.filter(r => ['Variavel', 'variavel'].includes(r.categoria)),
      extras: compReceitas.filter(r => !['Fixa', 'fixa', 'Variavel', 'variavel'].includes(r.categoria))
    };
  }, [compReceitas]);

  const isLoading = diagLoading || compLoading;

  if (isLoading) {
    return (
      <Card className="h-full bg-slate-900/50 border-white/5">
        <CardHeader className="space-y-2">
           <Skeleton className="h-6 w-32 bg-slate-800" />
           <Skeleton className="h-20 w-full rounded-xl bg-slate-800" />
        </CardHeader>
        <CardContent>
           <Skeleton className="h-40 w-full bg-slate-800" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn(
      "h-full bg-slate-900/50 backdrop-blur-md border border-white/10 shadow-lg transition-all duration-300 group ring-1 ring-white/5 relative overflow-hidden",
      "hover:bg-slate-900/60 hover:border-emerald-500/40 hover:-translate-y-1 hover:shadow-2xl hover:shadow-emerald-500/10"
    )}>
      
      {/* Decorative Top Line */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-400 opacity-80" />

      <CardHeader className="pb-4 pt-6">
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/20 text-emerald-400 group-hover:animate-pulse transition-all">
                    <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                    <CardTitle className="text-lg font-bold text-white tracking-wide group-hover:text-emerald-300 transition-colors">RECEITAS</CardTitle>
                    <p className="text-[10px] text-emerald-400/80 font-mono uppercase tracking-widest mt-0.5">Entradas Financeiras</p>
                </div>
            </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Total Display */}
        <div className="bg-gradient-to-br from-emerald-900/40 to-slate-900 border border-emerald-500/20 p-5 rounded-xl relative overflow-hidden group/total transition-all duration-300 hover:border-emerald-500/50">
          <div className="absolute right-0 top-0 p-4 opacity-5 group-hover/total:opacity-10 transition-opacity">
            <DollarSign className="w-20 h-20 text-emerald-400 group-hover/total:scale-110 transition-transform duration-500" />
          </div>
          
          <p className="text-xs text-emerald-200/60 uppercase tracking-widest font-bold mb-1">Renda Mensal Total</p>
          <div className="flex items-baseline gap-1 group-hover/total:scale-105 transition-transform duration-300 origin-left">
             <span className="text-emerald-500 font-medium text-lg">R$</span>
             <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight drop-shadow-lg">
                {(grandTotal).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
             </h2>
          </div>
        </div>

        {/* Tabs for Categories */}
        <Tabs defaultValue="diag" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-slate-950/50 p-1 gap-1 h-9 mb-4 border border-white/5 rounded-lg">
            {['diag', 'fix', 'var', 'ext'].map(tab => (
              <TabsTrigger 
                key={tab}
                value={tab}
                className={cn(
                  "text-[10px] uppercase font-bold tracking-wider data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-300 data-[state=active]:border-emerald-500/30 border border-transparent transition-all rounded-md h-7"
                )}
              >
                {tab === 'diag' ? 'Diag' : tab === 'fix' ? 'Fixas' : tab === 'var' ? 'Var' : 'Ext'}
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="min-h-[200px] max-h-[300px] overflow-y-auto pr-2 custom-scrollbar space-y-2">
            
            {/* Tab: Diagnostico */}
            <TabsContent value="diag" className="mt-0 space-y-2 animate-in fade-in slide-in-from-left-2 duration-300">
               <div className="p-3 bg-white/5 rounded-lg border border-white/5 hover:border-emerald-500/30 transition-colors group/item hover:bg-white/10">
                  <div className="flex justify-between items-center mb-1">
                     <span className="text-sm font-medium text-slate-300 group-hover/item:text-white transition-colors">Principal</span>
                     <span className="font-bold text-emerald-400">{formatBRL(diagTotals.total_principal)}</span>
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono uppercase">Salário / Prolabore Liquido</div>
               </div>
               
               {diagTotals.total_familiar > 0 && (
                 <div className="p-3 bg-white/5 rounded-lg border border-white/5 hover:border-emerald-500/30 transition-colors group/item hover:bg-white/10">
                    <div className="flex justify-between items-center mb-1">
                       <span className="text-sm font-medium text-slate-300 group-hover/item:text-white transition-colors">Familiar</span>
                       <span className="font-bold text-emerald-400">{formatBRL(diagTotals.total_familiar)}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono uppercase">Renda Cônjuge</div>
                 </div>
               )}

               {diagTotals.total_outras_fontes > 0 && (
                 <div className="p-3 bg-white/5 rounded-lg border border-white/5 hover:border-emerald-500/30 transition-colors group/item hover:bg-white/10">
                    <div className="flex justify-between items-center mb-1">
                       <span className="text-sm font-medium text-slate-300 group-hover/item:text-white transition-colors">Variável/Outras</span>
                       <span className="font-bold text-emerald-400">{formatBRL(diagTotals.total_outras_fontes)}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono uppercase">Bônus, PLR, Aluguéis (Média)</div>
                 </div>
               )}
            </TabsContent>

            {/* Tab: Fixas */}
            <TabsContent value="fix" className="mt-0 space-y-2 animate-in fade-in slide-in-from-left-2 duration-300">
               {categorizedExtras.fixas.length > 0 ? (
                 categorizedExtras.fixas.map(item => (
                   <div key={item.id} className="p-3 bg-emerald-500/5 rounded-lg border border-emerald-500/10 flex justify-between items-center hover:bg-emerald-500/10 transition-colors">
                      <span className="text-sm font-medium text-emerald-200">{item.descricao}</span>
                      <span className="font-bold text-emerald-400">{formatBRL(item.valor_mensal)}</span>
                   </div>
                 ))
               ) : (
                 <p className="text-xs text-center text-slate-500 py-8 italic border border-dashed border-white/10 rounded-lg">Nenhuma receita fixa extra.</p>
               )}
            </TabsContent>

            {/* Tab: Variaveis */}
            <TabsContent value="var" className="mt-0 space-y-2 animate-in fade-in slide-in-from-left-2 duration-300">
                {categorizedExtras.variaveis.length > 0 ? (
                 categorizedExtras.variaveis.map(item => (
                   <div key={item.id} className="p-3 bg-emerald-500/5 rounded-lg border border-emerald-500/10 flex justify-between items-center hover:bg-emerald-500/10 transition-colors">
                      <span className="text-sm font-medium text-emerald-200">{item.descricao}</span>
                      <span className="font-bold text-emerald-400">{formatBRL(item.valor_mensal)}</span>
                   </div>
                 ))
               ) : (
                 <p className="text-xs text-center text-slate-500 py-8 italic border border-dashed border-white/10 rounded-lg">Nenhuma receita variável extra.</p>
               )}
            </TabsContent>

            {/* Tab: Extras */}
            <TabsContent value="ext" className="mt-0 space-y-2 animate-in fade-in slide-in-from-left-2 duration-300">
               {categorizedExtras.extras.length > 0 ? (
                 categorizedExtras.extras.map(item => (
                   <div key={item.id} className="p-3 bg-emerald-500/5 rounded-lg border border-emerald-500/10 flex justify-between items-center hover:bg-emerald-500/10 transition-colors">
                      <span className="text-sm font-medium text-emerald-200">{item.descricao}</span>
                      <span className="font-bold text-emerald-400">{formatBRL(item.valor_mensal)}</span>
                   </div>
                 ))
               ) : (
                 <p className="text-xs text-center text-slate-500 py-8 italic border border-dashed border-white/10 rounded-lg">Nenhuma receita extra.</p>
               )}
            </TabsContent>

          </div>
        </Tabs>

        <div className="bg-slate-950/30 p-3 rounded-lg border border-white/5 flex gap-3 items-start">
           <HelpCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
           <p className="text-[11px] text-slate-400 leading-relaxed">
             Dados da aba <strong className="text-emerald-400">Diag</strong> vêm do seu perfil. Adicione rendas extras pelo menu "Receitas Complementares".
           </p>
        </div>

      </CardContent>
    </Card>
  );
}
