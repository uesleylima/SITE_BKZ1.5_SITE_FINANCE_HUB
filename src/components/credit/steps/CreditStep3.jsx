
import React from 'react';
import { Card } from '@/components/ui/card';
import { Building2, LineChart, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

const GuaranteeOption = ({ id, title, description, icon: Icon, isSelected, onSelect }) => (
  <Card 
    onClick={() => onSelect(id)}
    className={cn(
      "relative p-8 flex flex-col items-center text-center gap-4 cursor-pointer transition-all duration-300 border-2 group hover:scale-[1.02]",
      isSelected 
        ? "bg-blue-900/20 border-blue-500 shadow-xl shadow-blue-900/20" 
        : "bg-slate-800/30 border-slate-700/50 hover:bg-slate-800 hover:border-slate-600"
    )}
  >
    {isSelected && (
      <div className="absolute top-4 right-4 text-blue-500">
        <ShieldCheck className="w-6 h-6 animate-in zoom-in duration-300" />
      </div>
    )}
    
    <div className={cn(
      "p-4 rounded-full transition-colors duration-300",
      isSelected ? "bg-blue-500 text-white" : "bg-slate-900 text-slate-400 group-hover:text-slate-200"
    )}>
      <Icon className="w-8 h-8" />
    </div>
    
    <div>
      <h3 className={cn("text-lg font-bold mb-2 transition-colors", isSelected ? "text-white" : "text-slate-200")}>
        {title}
      </h3>
      <p className="text-sm text-slate-400 leading-relaxed max-w-xs mx-auto">
        {description}
      </p>
    </div>
  </Card>
);

export default function CreditStep3({ selectedGuarantees, onToggleGuarantee }) {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white mb-2">Escolha suas Garantias</h2>
        <p className="text-slate-400">Adicionar garantias pode reduzir drasticamente os juros e aumentar o prazo.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        <GuaranteeOption 
          id="investment"
          title="Garantia de Investimentos"
          description="Use sua carteira de investimentos como colateral sem precisar resgatar. Taxas a partir de 1% a.m."
          icon={LineChart}
          isSelected={selectedGuarantees.includes('investment')}
          onSelect={() => onToggleGuarantee('investment')}
        />
        
        <GuaranteeOption 
          id="property"
          title="Garantia de Imóvel"
          description="Refinancie seu imóvel (Home Equity) para prazos longos (até 240 meses) e taxas reduzidas."
          icon={Building2}
          isSelected={selectedGuarantees.includes('property')}
          onSelect={() => onToggleGuarantee('property')}
        />
      </div>
    </div>
  );
}
