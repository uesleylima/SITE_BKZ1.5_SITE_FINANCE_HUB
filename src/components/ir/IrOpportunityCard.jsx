
import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowRight, HelpCircle, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function IrOpportunityCard({ opportunity, onReview }) {
  const getPriorityInfo = (p) => {
      switch(p) {
          case 'critical': return { label: 'CRÍTICA', color: 'text-red-400 bg-red-500/10 border-red-500/20' };
          case 'high': return { label: 'ALTA', color: 'text-orange-400 bg-orange-500/10 border-orange-500/20' };
          case 'medium': return { label: 'MÉDIA', color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' };
          default: return { label: 'BAIXA', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' };
      }
  };

  const priority = getPriorityInfo(opportunity.priority);

  return (
    <Card className={cn("p-6 bg-slate-800/30 border-slate-700/50 rounded-xl transition-all hover:bg-slate-800/50", opportunity.status === 'reviewed' && "opacity-60")}>
        <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1 space-y-4">
                <div className="flex items-center gap-3">
                    <Badge variant="outline" className={cn("border font-bold tracking-wider", priority.color)}>
                        {priority.label}
                    </Badge>
                    <span className="text-xs text-slate-500 font-bold uppercase">{opportunity.category}</span>
                </div>
                
                <div>
                    <h4 className="text-xl font-bold text-white mb-2">{opportunity.title}</h4>
                    <p className="text-slate-300 text-sm leading-relaxed">{opportunity.description}</p>
                </div>
                
                {opportunity.potential_savings > 0 && (
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-900/20 border border-green-500/20 rounded-lg">
                        <span className="text-green-500 font-bold text-sm">Economia Potencial:</span>
                        <span className="text-green-400 font-bold text-lg">
                            {opportunity.potential_savings.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        </span>
                    </div>
                )}

                <div className="bg-slate-900/30 p-3 rounded-lg border border-slate-800/50">
                    <p className="text-xs text-slate-500 flex items-center gap-1 mb-2 font-semibold">
                        <HelpCircle className="w-3 h-3" /> Por que estou vendo isso?
                    </p>
                    <ul className="text-xs text-slate-400 list-disc list-inside space-y-1">
                        <li>Identificamos renda compatível com esta dedução.</li>
                        <li>Nenhum lançamento similar foi encontrado nos seus registros.</li>
                    </ul>
                </div>
            </div>
            
            <div className="flex flex-col gap-3 justify-center min-w-[200px] border-l border-slate-800 pl-6 border-dashed">
                <Button className="w-full bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-900/20">
                    {opportunity.action || 'Resolver Agora'} <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
                
                <Button variant="outline" className="w-full border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800">
                    <ExternalLink className="w-4 h-4 mr-2" /> Ver Evidências
                </Button>

                <div className="flex items-center justify-center gap-2 mt-2 pt-4 border-t border-slate-800">
                    <Checkbox 
                        id={`check-${opportunity.id}`} 
                        checked={opportunity.status === 'reviewed'}
                        onCheckedChange={() => onReview(opportunity.id)}
                        className="border-slate-600 data-[state=checked]:bg-green-500 data-[state=checked]:border-green-500"
                    />
                    <label htmlFor={`check-${opportunity.id}`} className="text-xs text-slate-400 cursor-pointer select-none hover:text-white transition-colors">
                        Marcar como revisado
                    </label>
                </div>
            </div>
        </div>
    </Card>
  );
}
