import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Calculator, ArrowRight, HelpCircle } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const TaxCalc = () => {
  const [income, setIncome] = useState('');
  const [deductions, setDeductions] = useState('');
  const [result, setResult] = useState(null);

  const calculate = () => {
    // Mock Calculation logic for demo
    const inc = parseFloat(income) || 0;
    const ded = parseFloat(deductions) || 0;
    const base = Math.max(0, inc - ded);
    let tax = 0;
    
    // Very simplified generic brackets
    if (base > 50000) tax = base * 0.275;
    else if (base > 30000) tax = base * 0.15;
    else tax = 0;

    setResult(tax);
  };

  return (
    <Card className="bg-slate-50 dark:bg-slate-900 border-none shadow-sm">
       <CardContent className="p-8">
          <div className="flex flex-col md:flex-row gap-8 items-center">
             <div className="flex-1 space-y-4 w-full">
                <h3 className="text-xl font-bold flex items-center gap-2">
                   <Calculator className="w-6 h-6 text-blue-600" /> Calculadora de Impostos
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase">Renda Tributável (Anual)</label>
                      <Input 
                        placeholder="R$ 0,00" 
                        value={income} 
                        onChange={e => setIncome(e.target.value)}
                        className="bg-white"
                      />
                   </div>
                   <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">
                         Deduções <HelpCircle className="w-3 h-3 text-slate-400" />
                      </label>
                      <Input 
                        placeholder="R$ 0,00" 
                        value={deductions} 
                        onChange={e => setDeductions(e.target.value)}
                        className="bg-white"
                      />
                   </div>
                   <div className="space-y-1 md:col-span-2">
                      <label className="text-xs font-bold text-slate-500 uppercase">Modelo de Declaração</label>
                      <Select defaultValue="completa">
                         <SelectTrigger className="bg-white">
                            <SelectValue placeholder="Selecione..." />
                         </SelectTrigger>
                         <SelectContent>
                            <SelectItem value="completa">Completa (Deduções Legais)</SelectItem>
                            <SelectItem value="simplificada">Simplificada (Desconto Padrão)</SelectItem>
                         </SelectContent>
                      </Select>
                   </div>
                </div>
                <Button className="w-full" onClick={calculate}>Calcular Estimativa</Button>
             </div>

             <div className="w-full md:w-64 bg-white dark:bg-slate-950 p-6 rounded-xl border text-center shadow-sm">
                <p className="text-slate-500 text-sm mb-2">Imposto Estimado</p>
                <h2 className="text-3xl font-black text-slate-900 dark:text-white">
                   {result !== null ? `R$ ${result.toLocaleString('pt-BR', {maximumFractionDigits: 2})}` : '---'}
                </h2>
                <p className="text-xs text-slate-400 mt-2">Valor aproximado.</p>
             </div>
          </div>
       </CardContent>
    </Card>
  );
};

export default TaxCalc;