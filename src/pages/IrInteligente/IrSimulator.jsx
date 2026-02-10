
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Calculator, TrendingDown, AlertTriangle } from 'lucide-react';
import { useIrInteligente } from '@/hooks/useIrInteligente';

export default function IrSimulator() {
  const { incomes, deductions, dependents } = useIrInteligente();
  const [scenarios, setScenarios] = useState({
    simplificada: { tax: 0, effectiveRate: 0 },
    completa: { tax: 0, effectiveRate: 0 }
  });
  
  // Toggles initialized
  const [settings, setSettings] = useState({
    includeDependents: true,
    includeEducation: true,
    includeHealth: true,
    includePgbl: false,
    includeDonations: false,
    includeAlimony: false
  });

  // Calculate available toggles based on data
  const hasDependents = dependents && dependents.length > 0;
  const hasHealth = deductions && deductions.some(d => d.category === 'health');
  const hasEducation = deductions && deductions.some(d => d.category === 'education');
  // Mock logic for complex scenarios not yet in simple data model
  const hasPgbl = false; 
  const hasDonations = false;
  const hasAlimony = false;

  // Simple calculation logic for demonstration
  useEffect(() => {
    const totalIncome = incomes.reduce((acc, curr) => acc + (Number(curr.gross_value) || 0), 0);
    
    // Simplificada: 20% discount limited to approx 16k
    const discountSimp = Math.min(totalIncome * 0.20, 16754.34);
    const baseSimp = Math.max(0, totalIncome - discountSimp);
    const taxSimp = baseSimp * 0.15; // Simplified flat rate for demo

    // Completa: Real deductions
    let totalDeductions = 0;
    if (settings.includeDependents && hasDependents) totalDeductions += dependents.length * 2275.08;
    if (settings.includeEducation && hasEducation) {
        const edu = deductions.filter(d => d.category === 'education').reduce((acc, c) => acc + (Number(c.value) || 0), 0);
        totalDeductions += Math.min(edu, 3561.50); // Per person limit simplificaton
    }
    if (settings.includeHealth && hasHealth) {
         totalDeductions += deductions.filter(d => d.category === 'health').reduce((acc, c) => acc + (Number(c.value) || 0), 0);
    }
    
    // PGBL logic placeholder
    if (settings.includePgbl) {
        totalDeductions += totalIncome * 0.12; 
    }

    const baseComp = Math.max(0, totalIncome - totalDeductions);
    const taxComp = baseComp * 0.15; // Simplified flat rate

    setScenarios({
        simplificada: { tax: taxSimp, effectiveRate: (taxSimp/totalIncome || 0) * 100 },
        completa: { tax: taxComp, effectiveRate: (taxComp/totalIncome || 0) * 100 }
    });

  }, [incomes, deductions, dependents, settings, hasDependents, hasHealth, hasEducation]);

  const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
         <div className="flex items-center gap-3">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Calculator className="w-5 h-5 text-blue-400" /> Simulador de Cenários
            </h3>
            {/* Task 1.2: Warning badge */}
            <Badge className="bg-yellow-500/10 border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/20 flex items-center gap-1">
                <AlertTriangle size={12} /> Estimativa | Valide com contador
            </Badge>
         </div>
      </div>

      <Card className="bg-slate-900/50 border-slate-800 p-4">
        <h4 className="text-sm font-medium text-slate-400 mb-3">Opções de Simulação (Detectadas automaticamente)</h4>
        <div className="flex flex-wrap gap-6">
             {/* Task 3: Conditional Toggles */}
             {hasDependents && (
                 <div className="flex items-center space-x-2">
                    <Switch 
                        id="dep-toggle" 
                        checked={settings.includeDependents}
                        onCheckedChange={(c) => setSettings(s => ({...s, includeDependents: c}))}
                    />
                    <div className="flex flex-col">
                        <Label htmlFor="dep-toggle" className="text-sm text-slate-300">Dependentes</Label>
                        <span className="text-xs text-green-500">Impacto: R$ {formatCurrency(dependents.length * 2275.08)}</span>
                    </div>
                 </div>
             )}
             
             {hasHealth && (
                 <div className="flex items-center space-x-2">
                    <Switch 
                        id="health-toggle"
                        checked={settings.includeHealth}
                        onCheckedChange={(c) => setSettings(s => ({...s, includeHealth: c}))}
                    />
                     <div className="flex flex-col">
                        <Label htmlFor="health-toggle" className="text-sm text-slate-300">Saúde</Label>
                        <span className="text-xs text-green-500">Deduz integral</span>
                    </div>
                 </div>
             )}

             {hasEducation && (
                 <div className="flex items-center space-x-2">
                    <Switch 
                        id="edu-toggle"
                        checked={settings.includeEducation}
                        onCheckedChange={(c) => setSettings(s => ({...s, includeEducation: c}))}
                    />
                    <div className="flex flex-col">
                        <Label htmlFor="edu-toggle" className="text-sm text-slate-300">Educação</Label>
                        <span className="text-xs text-green-500">Limite anual</span>
                    </div>
                 </div>
             )}

             {/* Examples of inactive toggles for demonstration of logic */}
             {!hasPgbl && (
                 <div className="flex items-center space-x-2 opacity-50 cursor-not-allowed" title="Sem dados de PGBL">
                    <Switch id="pgbl-toggle" disabled />
                    <Label htmlFor="pgbl-toggle" className="text-sm text-slate-500">PGBL/VGBL</Label>
                 </div>
             )}
         </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Simplificada */}
        <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
                <CardTitle className="text-white">Declaração Simplificada</CardTitle>
                <CardDescription>Desconto padrão de 20%</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold text-white mb-2">{formatCurrency(scenarios.simplificada.tax)}</div>
                <div className="text-sm text-slate-400 mb-4">Imposto Estimado a Pagar</div>
                <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-500 h-full" style={{ width: `${Math.min(scenarios.simplificada.effectiveRate * 2, 100)}%` }}></div>
                </div>
                <div className="mt-2 text-xs text-slate-500 text-right">Alíquota Efetiva: {scenarios.simplificada.effectiveRate.toFixed(2)}%</div>
            </CardContent>
        </Card>

        {/* Completa */}
        <Card className={`bg-slate-800/50 border-slate-700 ${scenarios.completa.tax < scenarios.simplificada.tax ? 'border-green-500/50 ring-1 ring-green-500/20' : ''}`}>
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="text-white">Declaração Completa</CardTitle>
                        <CardDescription>Todas as deduções legais</CardDescription>
                    </div>
                    {scenarios.completa.tax < scenarios.simplificada.tax && (
                        <div className="bg-green-500/20 text-green-400 px-2 py-1 rounded text-xs font-bold flex items-center gap-1">
                            <TrendingDown size={14} /> Melhor Opção
                        </div>
                    )}
                </div>
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold text-white mb-2">{formatCurrency(scenarios.completa.tax)}</div>
                <div className="text-sm text-slate-400 mb-4">Imposto Estimado a Pagar</div>
                 <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                    <div className="bg-green-500 h-full" style={{ width: `${Math.min(scenarios.completa.effectiveRate * 2, 100)}%` }}></div>
                </div>
                <div className="mt-2 text-xs text-slate-500 text-right">Alíquota Efetiva: {scenarios.completa.effectiveRate.toFixed(2)}%</div>
                
                {scenarios.completa.tax < scenarios.simplificada.tax && (
                     <div className="mt-4 p-3 bg-green-500/10 rounded-lg text-sm text-green-300">
                        Economia estimada de <strong>{formatCurrency(scenarios.simplificada.tax - scenarios.completa.tax)}</strong>
                     </div>
                )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
