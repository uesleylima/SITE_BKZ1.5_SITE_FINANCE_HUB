
import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowRight, Clock, Calculator } from 'lucide-react';
import { cn } from '@/lib/utils';

const OBJECTIVES = [
  { id: 'liquidity', label: 'Liquidez', icon: '💧' },
  { id: 'investment', label: 'Investimento', icon: '📈' },
  { id: 'debt', label: 'Renegociar dívida', icon: '🔄' },
  { id: 'capital', label: 'Capital de giro', icon: '🏢' },
  { id: 'property', label: 'Imóvel', icon: '🏠' },
  { id: 'education', label: 'Educação', icon: '📚' },
  { id: 'travel', label: 'Viagem', icon: '✈️' },
  { id: 'other', icon: '⭐' }, // Changed label to be shorter, as per previous implementation logic in other components
];

export default function CreditStep1({ preferences, onUpdate, onNext }) {
  
  const handleObjectiveSelect = (objId) => {
    onUpdate('objective', objId);
  };

  // Calculate estimated installment for display
  const amountVal = parseFloat(preferences.amount) || 0;
  const termVal = preferences.term || 24;
  const estimatedInstallment = termVal > 0 ? amountVal / termVal : 0;

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto pb-6">
      
      {/* Top Grid: Need & Term */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
        
        {/* Card 1: Necessidade */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 max-h-[320px] overflow-hidden flex flex-col">
            <div className="mb-4">
                <h3 className="text-lg font-semibold text-white mb-1">Qual sua necessidade hoje?</h3>
                <p className="text-sm text-slate-400">Defina os valores iniciais da simulação</p>
            </div>

            <div className="flex-1 flex flex-col justify-between space-y-4">
                {/* Amount */}
                <div className="space-y-2">
                    <Label className="text-slate-300 text-xs font-medium uppercase tracking-wider">
                        Quanto você precisa?
                    </Label>
                    <div className="relative group">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold group-focus-within:text-cyan-400 transition-colors">R$</span>
                        <Input 
                            type="number"
                            placeholder="0,00"
                            className="pl-10 bg-slate-950/50 border-white/10 text-white text-lg font-bold placeholder:text-slate-600 focus-visible:ring-cyan-500 focus-visible:border-cyan-500 h-11 py-2.5"
                            value={preferences.amount}
                            onChange={(e) => onUpdate('amount', e.target.value)}
                        />
                    </div>
                </div>

                {/* Deadline */}
                <div className="space-y-2">
                    <Label className="text-slate-300 text-xs font-medium uppercase tracking-wider">
                        Para quando?
                    </Label>
                    <Select 
                        value={preferences.deadline} 
                        onValueChange={(val) => onUpdate('deadline', val)}
                    >
                        <SelectTrigger className="bg-slate-950/50 border-white/10 text-white h-11 focus:ring-cyan-500 focus:border-cyan-500 py-2.5">
                            <SelectValue placeholder="Selecione..." />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-slate-800 text-white">
                            <SelectItem value="today">Hoje (Urgente)</SelectItem>
                            <SelectItem value="7days">Em até 7 dias</SelectItem>
                            <SelectItem value="30days">Em até 30 dias</SelectItem>
                            <SelectItem value="flexible">Flexível</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Max Installment */}
                <div className="space-y-2">
                    <Label className="text-slate-300 text-xs font-medium uppercase tracking-wider">
                         Parcela máxima (opcional)
                    </Label>
                    <div className="relative group">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold group-focus-within:text-cyan-400 transition-colors">R$</span>
                        <Input 
                            type="number"
                            placeholder="0,00"
                            className="pl-10 bg-slate-950/50 border-white/10 text-white text-lg font-bold placeholder:text-slate-600 focus-visible:ring-cyan-500 focus-visible:border-cyan-500 h-11 py-2.5"
                            value={preferences.maxInstallment || ''}
                            onChange={(e) => onUpdate('maxInstallment', e.target.value)}
                        />
                    </div>
                </div>
            </div>
        </div>

        {/* Card 2: Prazo */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 max-h-[320px] overflow-hidden flex flex-col">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-lg font-semibold text-white mb-1">Prazo desejado</h3>
                    <p className="text-sm text-slate-400">Em quanto tempo quer pagar?</p>
                </div>
                <div className="text-right">
                    <span className="text-3xl font-bold text-cyan-400">{preferences.term}</span>
                    <span className="text-sm text-slate-400 ml-1">meses</span>
                </div>
            </div>

            <div className="flex-1 flex flex-col justify-center space-y-4 px-1">
                <Slider 
                    value={[preferences.term]}
                    min={1}
                    max={60}
                    step={1}
                    onValueChange={(v) => onUpdate('term', v[0])}
                    className="py-2 [&_.bg-primary]:bg-cyan-500 [&_.border-primary]:border-cyan-500"
                />
                
                <div className="flex justify-between text-xs text-slate-500 font-medium uppercase tracking-wider">
                    <span>1 mês</span>
                    <span>60 meses</span>
                </div>

                <div className="bg-slate-950/30 rounded-xl p-3 border border-white/5 mt-auto pt-3">
                     <div className="flex justify-between items-center mb-1">
                         <span className="text-slate-400 text-sm flex items-center gap-2">
                             <Calculator className="w-3 h-3" /> Estimativa de Parcela
                         </span>
                     </div>
                     <div className="text-2xl font-bold text-white">
                        {estimatedInstallment > 0 
                            ? estimatedInstallment.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
                            : 'R$ 0,00'
                        }
                        <span className="text-xs text-slate-500 font-normal ml-2">/mês*</span>
                     </div>
                     <p className="text-[10px] text-slate-600 mt-2">*Valor aproximado sem juros. O valor final dependerá da análise de crédito.</p>
                </div>
            </div>
        </div>

      </div>

      {/* Card 3: Objectives */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="mb-4">
             <h3 className="text-lg font-semibold text-white mb-1">Objetivo do crédito</h3>
             <p className="text-sm text-slate-400">Para que você vai usar este recurso?</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {OBJECTIVES.map((obj) => (
              <button
                key={obj.id}
                onClick={() => handleObjectiveSelect(obj.id)}
                className={cn(
                  "flex flex-col items-center justify-center p-2 rounded-xl border min-h-[64px] transition-all duration-200 gap-1.5",
                  preferences.objective === obj.id 
                    ? "bg-cyan-500/15 border-cyan-400/60 ring-1 ring-cyan-400/60 shadow-[0_0_15px_rgba(34,211,238,0.15)]" 
                    : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:border-white/20 hover:text-white"
                )}
              >
                <span className="text-xl drop-shadow-md">{obj.icon}</span>
                <span className={cn(
                    "text-[11px] font-medium tracking-wide",
                    preferences.objective === obj.id ? "text-cyan-100" : "text-slate-400"
                )}>{obj.label}</span>
              </button>
            ))}
          </div>
      </div>

      <div className="flex justify-end pt-2">
        <Button 
          onClick={onNext}
          className="bg-cyan-600 hover:bg-cyan-500 text-white px-8 py-6 text-lg rounded-xl shadow-[0_0_20px_rgba(8,145,178,0.3)] hover:shadow-[0_0_25px_rgba(8,145,178,0.5)] hover:scale-[1.02] transition-all group font-bold"
        >
          Gerar rotas iniciais <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </Button>
      </div>
    </div>
  );
}
