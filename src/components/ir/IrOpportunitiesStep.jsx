
import React, { useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { useIrInteligente } from '@/hooks/useIrInteligente';
import { useIrOpportunities } from '@/hooks/useIrOpportunities';
import { Loader2, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import IrOpportunitiesEmpty from './IrOpportunitiesEmpty';
import IrOpportunityCard from './IrOpportunityCard';
import IrOpportunitiesScore from './IrOpportunitiesScore';

export default function IrOpportunitiesStep() {
  const { user, profile, incomes, assets, deductions, dependents } = useIrInteligente();
  const { opportunities, loading, loadOpportunities, markAsReviewed } = useIrOpportunities(user?.id, profile?.id);

  useEffect(() => {
    if (user && profile) {
        loadOpportunities(incomes, assets);
    }
  }, [user, profile, incomes, assets, loadOpportunities]);

  if (loading && opportunities.length === 0) {
      return <div className="flex items-center justify-center h-64"><Loader2 className="animate-spin w-8 h-8 text-blue-500" /></div>;
  }

  const aggregatedData = {
      totalIncome: incomes?.reduce((acc, i) => acc + (Number(i.gross_value) || 0), 0),
      dependents,
      deductions,
      assets
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
        <div>
            <h3 className="text-xl font-bold text-white mb-1">Oportunidades Detectadas</h3>
            <p className="text-slate-400 text-sm">Nossa IA analisou seus dados e encontrou {opportunities.length} pontos de atenção.</p>
        </div>

        {opportunities.length === 0 ? (
            <IrOpportunitiesEmpty />
        ) : (
            <>
                <IrOpportunitiesScore data={aggregatedData} />
                
                <div className="grid grid-cols-1 gap-4">
                    {opportunities.map(opp => (
                        <IrOpportunityCard 
                            key={opp.id} 
                            opportunity={opp} 
                            onReview={markAsReviewed} 
                        />
                    ))}
                </div>
            </>
        )}
    </div>
  );
}
