
import React, { useEffect, useState, useMemo, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useIrInteligente } from '@/hooks/useIrInteligente';
import { useIrSimulator } from '@/hooks/useIrSimulator';
import { Loader2, TrendingUp, Download, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/use-toast';
import IrImpactFactors from '@/components/ir/IrImpactFactors';
import IrPersonalizedTips from '@/components/ir/IrPersonalizedTips';
import IrQuickSimulators from '@/components/ir/IrQuickSimulators';

export default function IrSimulatorStep() {
  const { incomes, deductions, taxYear, dependents, assets } = useIrInteligente();
  const { scenarios, loading: scenarioLoading, error, calculateScenarios, exportSimulation } = useIrSimulator();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('base');
  
  // Ref to track if we've already calculated for the current data
  const hasCalculatedRef = useRef(false);
  const dataLengthRef = useRef(0);

  const currentDataLength = (incomes?.length || 0) + (deductions?.length || 0);

  useEffect(() => {
    // Only calculate if we haven't calculated yet OR if the data amount has changed significantly
    // This prevents infinite loops if calculateScenarios causes a re-render
    if (!hasCalculatedRef.current || dataLengthRef.current !== currentDataLength) {
      if (incomes && incomes.length >= 0) {
        const totalIncome = incomes.reduce((acc, i) => acc + (Number(i.gross_value) || 0), 0);
        const officialDeductions = deductions?.reduce((acc, d) => acc + (Number(d.value) || 0), 0) || 0;
        const taxRetained = incomes.reduce((acc, i) => acc + (Number(i.tax_withheld) || 0), 0);
        
        calculateScenarios({
          totalIncome,
          officialDeductions,
          taxRetained
        });
        
        hasCalculatedRef.current = true;
        dataLengthRef.current = currentDataLength;
      }
    }
  }, [incomes, deductions, currentDataLength, calculateScenarios]);

  const activeScenario = useMemo(() => {
    if (!scenarios) return null;
    return scenarios[activeTab];
  }, [scenarios, activeTab]);

  const aggregatedData = useMemo(() => ({
      totalIncome: scenarios?.base?.totalIncome || 0,
      deductions: deductions || [],
      dependents: dependents || [],
      assets: assets || [],
      incomes: incomes || []
  }), [scenarios, deductions, dependents, assets, incomes]);

  const handleExport = () => {
      const data = exportSimulation();
      if(data) {
          toast({ title: "Dados exportados", description: "Simulação salva no console para referência." });
      }
  };

  const handleRecalculate = () => {
     hasCalculatedRef.current = false;
     // Trigger re-run by forcing update or just calling directly
     const totalIncome = incomes.reduce((acc, i) => acc + (Number(i.gross_value) || 0), 0);
     const officialDeductions = deductions?.reduce((acc, d) => acc + (Number(d.value) || 0), 0) || 0;
     const taxRetained = incomes.reduce((acc, i) => acc + (Number(i.tax_withheld) || 0), 0);
     calculateScenarios({ totalIncome, officialDeductions, taxRetained });
  };

  if (!incomes) {
      return (
          <div className="flex flex-col items-center justify-center h-64 gap-4">
              <Loader2 className="animate-spin w-10 h-10 text-blue-500" />
              <p className="text-slate-400">Carregando dados fiscais...</p>
          </div>
      );
  }

  if (scenarioLoading && !scenarios) {
      return (
          <div className="flex flex-col items-center justify-center h-64 gap-4">
              <Loader2 className="animate-spin w-10 h-10 text-blue-500" />
              <p className="text-slate-400">Calculando cenários...</p>
          </div>
      );
  }

  if (error) {
      return (
          <div className="flex flex-col items-center justify-center h-64 gap-4">
              <p className="text-red-400">Erro na simulação: {error}</p>
              <Button onClick={handleRecalculate}>Tentar Novamente</Button>
          </div>
      );
  }

  if (!activeScenario) return null;

  const StatCard = ({ label, value, type = 'neutral' }) => (
      <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800">
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">{label}</p>
          <p className={cn("text-xl font-bold", 
              type === 'positive' ? "text-green-400" : 
              type === 'negative' ? "text-red-400" : "text-white"
          )}>
              {value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </p>
      </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
       <div className="flex items-center justify-between">
           <div>
               <h3 className="text-xl font-bold text-white mb-1">Simulador Fiscal 2024</h3>
               <p className="text-slate-400 text-sm">Compare cenários para decidir o melhor modelo de declaração.</p>
           </div>
           <div className="flex gap-2">
               <Button variant="ghost" size="sm" onClick={handleRecalculate}>
                   <RefreshCw className="w-4 h-4" />
               </Button>
               <Button variant="outline" className="border-slate-700 text-slate-300 hover:text-white" onClick={handleExport}>
                   <Download className="w-4 h-4 mr-2" /> Exportar
               </Button>
           </div>
       </div>

       <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
           <TabsList className="bg-slate-800 p-1 w-full grid grid-cols-3 mb-6">
               <TabsTrigger value="base">Completa</TabsTrigger>
               <TabsTrigger value="optimized">Simplificada</TabsTrigger>
               <TabsTrigger value="conservative">Conservadora</TabsTrigger>
           </TabsList>

           <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Results */}
                <Card className="lg:col-span-2 bg-slate-800/30 border-slate-700/50 p-6 space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <StatCard label="Renda Total" value={activeScenario.totalIncome} />
                        <StatCard label="Deduções Consideradas" value={activeScenario.totalDeductions} />
                        <StatCard label="Base de Cálculo" value={activeScenario.calculationBase} />
                        <StatCard label="Imposto Devido" value={activeScenario.irDue} type="negative" />
                    </div>
                    
                    <div className="pt-6 border-t border-slate-700/50">
                        <div className="flex items-center justify-between mb-2">
                             <span className="text-slate-400">Imposto Retido na Fonte</span>
                             <span className="text-slate-300 font-medium">
                                 {activeScenario.taxRetained.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                             </span>
                        </div>
                        <div className={cn("flex items-center justify-between p-4 rounded-lg border", 
                            activeScenario.balance < 0 ? "bg-green-500/10 border-green-500/20" : "bg-red-500/10 border-red-500/20"
                        )}>
                             <span className="text-white font-bold">Saldo Final Estimado</span>
                             <div className="text-right">
                                 <span className={cn("text-xl font-bold", activeScenario.balance < 0 ? "text-green-400" : "text-red-400")}>
                                     {Math.abs(activeScenario.balance).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                 </span>
                                 <p className="text-xs text-slate-500">
                                     {activeScenario.balance < 0 ? 'A Restituir' : 'A Pagar'}
                                 </p>
                             </div>
                        </div>
                    </div>
                </Card>

                {/* Recommendation Panel */}
                <div className="space-y-6">
                    <Card className="bg-slate-800/30 border-slate-700/50 p-6 h-full flex flex-col">
                        <h4 className="text-white font-bold mb-4 flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-blue-400" />
                            Análise do Cenário
                        </h4>
                        
                        <div className="space-y-4 flex-1">
                            <div>
                                <p className="text-xs text-slate-500 mb-1">Alíquota Efetiva</p>
                                <div className="flex items-end gap-2">
                                    <span className="text-3xl font-bold text-white">{(activeScenario.effectiveRate * 100).toFixed(2)}%</span>
                                </div>
                                <div className="w-full bg-slate-700 h-2 rounded-full mt-2 overflow-hidden">
                                    <div 
                                        className="bg-blue-500 h-full rounded-full transition-all duration-500" 
                                        style={{ width: `${Math.min(activeScenario.effectiveRate * 100 * 3.6, 100)}%` }}
                                    ></div>
                                </div>
                            </div>
                            
                            <div className="p-4 bg-slate-900 rounded-lg border border-slate-800 text-sm text-slate-300 leading-relaxed">
                                {activeScenario.recommendation}
                            </div>
                        </div>
                        
                        <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white mt-6">
                            Aplicar Este Modelo
                        </Button>
                    </Card>
                </div>
           </div>
       </Tabs>

       {/* Advanced Tools Section */}
       <div className="space-y-8 border-t border-slate-800 pt-8 mt-8">
           <h3 className="text-xl font-bold text-white">Análise Inteligente</h3>
           
           <IrImpactFactors 
              incomes={incomes} 
              deductions={deductions} 
              dependents={dependents} 
              assets={assets} 
           />
           
           <IrQuickSimulators data={aggregatedData} />
           
           <IrPersonalizedTips data={aggregatedData} />
       </div>
    </div>
  );
}
