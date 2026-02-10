
import React, { useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, FileWarning, TrendingDown, Wallet, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const IrImpactFactors = React.memo(({ incomes, deductions, dependents, assets }) => {
  const factors = useMemo(() => {
    const list = [];
    const totalIncome = incomes?.reduce((acc, i) => acc + (Number(i.gross_value) || 0), 0) || 0;
    const taxRetained = incomes?.reduce((acc, i) => acc + (Number(i.tax_withheld) || 0), 0) || 0;
    const hasIncomes = incomes?.length > 0;
    
    // 1. Missing Incomes
    if (!hasIncomes) {
         list.push({
            id: 'missing_income',
            icon: AlertCircle,
            title: 'Sem Rendimentos',
            description: 'Nenhum rendimento foi cadastrado. A declaração não pode ser processada sem renda.',
            impact: 'crítico',
            color: 'text-red-400',
            bgColor: 'bg-red-500/10',
            borderColor: 'border-red-500/20'
         });
    }

    // 2. Dependents without expenses
    if (dependents?.length > 0) {
        const hasDependentExpenses = deductions?.some(d => 
            (d.description && d.description.toLowerCase().includes('dependente')) || 
            (d.notes && d.notes.toLowerCase().includes('dependente'))
        );
        
        if (!hasDependentExpenses) {
            list.push({
                id: 'dep_no_exp',
                icon: FileWarning,
                title: 'Dependentes sem Despesas',
                description: 'Existem dependentes cadastrados, mas nenhuma despesa vinculada a eles encontrada.',
                impact: 'médio',
                color: 'text-orange-400',
                bgColor: 'bg-orange-500/10',
                borderColor: 'border-orange-500/20'
            });
        }
    }

    // 3. Missing Health
    const hasHealth = deductions?.some(d => d.category === 'health');
    if (!hasHealth && totalIncome > 30000) {
        list.push({
            id: 'missing_health',
            icon: FileWarning,
            title: 'Sem Despesas Médicas',
            description: 'Nenhuma despesa médica identificada. É incomum não ter gastos de saúde no ano.',
            impact: 'baixo',
            color: 'text-blue-400',
            bgColor: 'bg-blue-500/10',
            borderColor: 'border-blue-500/20'
        });
    }
    
    // 4. Missing Education (if dependents exist)
    if (dependents?.length > 0) {
        const hasEducation = deductions?.some(d => d.category === 'education');
        if (!hasEducation) {
            list.push({
                id: 'missing_education',
                icon: FileWarning,
                title: 'Sem Despesas de Educação',
                description: 'Dependentes cadastrados geralmente possuem despesas de instrução dedutíveis.',
                impact: 'médio',
                color: 'text-yellow-400',
                bgColor: 'bg-yellow-500/10',
                borderColor: 'border-yellow-500/20'
            });
        }
    }

    // 5. Missing IRRF (High income but no tax retained)
    if (totalIncome > 40000 && taxRetained === 0) {
        list.push({
            id: 'missing_irrf',
            icon: Wallet,
            title: 'Sem Imposto Retido',
            description: 'Renda compatível com retenção na fonte, mas nenhum imposto pago antecipadamente.',
            impact: 'alto',
            color: 'text-red-400',
            bgColor: 'bg-red-500/10',
            borderColor: 'border-red-500/20'
        });
    }

    return list.slice(0, 5);
  }, [incomes, deductions, dependents]);

  if (factors.length === 0) return null;

  return (
    <Card className="bg-slate-800/30 border-slate-700/50 p-6 rounded-xl space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <AlertCircle className="w-5 h-5 text-orange-400" />
        <h3 className="text-lg font-bold text-white">Fatores de Risco Detectados</h3>
      </div>
      
      <div className="grid gap-3">
        {factors.map((factor) => (
          <div 
            key={factor.id} 
            className={cn("flex items-start justify-between p-4 rounded-lg border transition-all hover:bg-slate-800/50", factor.bgColor, factor.borderColor)}
          >
            <div className="flex gap-4">
              <div className={cn("mt-1 p-2 rounded-lg bg-black/20", factor.color)}>
                <factor.icon className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-white text-sm">{factor.title}</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-md leading-relaxed">{factor.description}</p>
                <div className={cn("inline-block mt-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded", factor.color, "bg-black/20")}>
                  Impacto {factor.impact}
                </div>
              </div>
            </div>
            <Button size="sm" variant="ghost" className={cn("hover:bg-black/20", factor.color)}>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        ))}
      </div>
    </Card>
  );
});

IrImpactFactors.displayName = 'IrImpactFactors';
export default IrImpactFactors;
