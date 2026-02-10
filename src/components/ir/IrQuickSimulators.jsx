
import React, { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { RefreshCw, Save, FlaskConical } from 'lucide-react';

const IrQuickSimulators = React.memo(({ data }) => {
  const [pgblPercent, setPgblPercent] = useState(0);
  const [dependentsCount, setDependentsCount] = useState(data.dependents?.length || 0);
  const [healthValue, setHealthValue] = useState(0);

  const simulation = useMemo(() => {
      const totalIncome = data.totalIncome || 0;
      const currentDeductions = data.deductions?.reduce((acc, d) => acc + (Number(d.value) || 0), 0) || 0;
      
      // PGBL Calculation (Max 12%)
      const pgblValue = totalIncome * (pgblPercent / 100);
      const pgblDeduction = Math.min(pgblValue, totalIncome * 0.12);

      // Dependents Calculation
      const currentDeps = data.dependents?.length || 0;
      const extraDeps = Math.max(0, dependentsCount - currentDeps);
      const dependentsDeduction = extraDeps * 2275.08;

      // New Total Deductions
      const newDeductions = currentDeductions + pgblDeduction + dependentsDeduction + Number(healthValue);
      const newBase = Math.max(0, totalIncome - newDeductions);

      // Simple Tax Calc (Approximate for 27.5% bracket)
      // This is a rough estimation for the "Quick Simulator" visualization
      const approximateTax = newBase * 0.275 - 10752; // Annual deduction approx
      const originalTax = Math.max(0, (totalIncome - currentDeductions) * 0.275 - 10752);
      
      const savings = Math.max(0, originalTax - Math.max(0, approximateTax));
      const newEffectiveRate = totalIncome > 0 ? (Math.max(0, approximateTax) / totalIncome) : 0;

      return { savings, newEffectiveRate, pgblValue };
  }, [pgblPercent, dependentsCount, healthValue, data.totalIncome, data.deductions, data.dependents]);

  return (
    <Card className="bg-slate-800/30 border-slate-700/50 p-6 rounded-xl space-y-6">
      <div className="flex items-center gap-2 border-b border-slate-700/50 pb-4">
        <FlaskConical className="w-5 h-5 text-purple-400" />
        <div>
           <h3 className="text-lg font-bold text-white">Laboratório de Cenários</h3>
           <p className="text-xs text-slate-400">Simule impactos financeiros em tempo real</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
         <div className="space-y-6">
            {/* Slider 1: PGBL */}
            <div className="space-y-3">
               <div className="flex justify-between text-sm">
                  <span className="text-slate-300">Aporte em PGBL (% da Renda)</span>
                  <span className="text-purple-400 font-bold">{pgblPercent}%</span>
               </div>
               <Slider 
                  value={[pgblPercent]} 
                  onValueChange={(v) => setPgblPercent(v[0])} 
                  max={12} 
                  step={1} 
                  className="py-2"
               />
               <p className="text-xs text-slate-500">
                  Valor Aporte: {simulation.pgblValue.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}
               </p>
            </div>

            {/* Input 2: Dependents */}
            <div className="space-y-2">
               <div className="flex justify-between text-sm">
                  <span className="text-slate-300">Total de Dependentes</span>
               </div>
               <div className="flex items-center gap-4">
                   <Input 
                        type="number" 
                        min="0"
                        max="20"
                        value={dependentsCount}
                        onChange={(e) => setDependentsCount(Number(e.target.value))}
                        className="bg-slate-900 border-slate-700 text-white w-20"
                   />
                   <span className="text-xs text-slate-500">Pessoas</span>
               </div>
            </div>

            {/* Input 3: Health/Edu */}
            <div className="space-y-2">
               <div className="flex justify-between text-sm">
                  <span className="text-slate-300">Despesas Extras (Saúde/Edu)</span>
               </div>
               <div className="flex items-center gap-4">
                   <Input 
                        type="number" 
                        min="0"
                        step="100"
                        value={healthValue}
                        onChange={(e) => setHealthValue(Number(e.target.value))}
                        className="bg-slate-900 border-slate-700 text-white w-32"
                   />
                   <span className="text-xs text-slate-500">R$ anual</span>
               </div>
            </div>
         </div>

         <div className="flex flex-col justify-center space-y-4 bg-slate-900/50 p-6 rounded-xl border border-slate-800">
            <p className="text-sm text-slate-400 text-center">Economia Estimada de Imposto</p>
            <div className="text-4xl font-bold text-green-400 text-center">
               {simulation.savings.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </div>
            
            <div className="flex justify-between text-xs text-slate-500 border-t border-slate-800 pt-4 mt-2">
                <span>Nova Alíquota Efetiva:</span>
                <span className="text-white font-bold">{(simulation.newEffectiveRate * 100).toFixed(2)}%</span>
            </div>

            <div className="pt-4 space-y-2">
               <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white">
                  <Save className="w-4 h-4 mr-2" /> Salvar Sugestão
               </Button>
               <Button variant="outline" className="w-full border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800">
                  <RefreshCw className="w-4 h-4 mr-2" /> Revisar Dados
               </Button>
            </div>
         </div>
      </div>
    </Card>
  );
});

IrQuickSimulators.displayName = 'IrQuickSimulators';
export default IrQuickSimulators;
