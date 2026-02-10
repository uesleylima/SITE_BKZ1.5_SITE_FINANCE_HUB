import React, { useState } from 'react';
import { X, TrendingUp, Wallet, CheckCircle2, ArrowRight, Activity, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function ModalCaminhoOtimizado({ isOpen, onClose, data, years }) {
  const [selectedOption, setSelectedOption] = useState(null);

  if (!isOpen) return null;

  const { metrics, currentVal, goalsAnalysis } = data;

  const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(val);

  // --- Dynamic Calcs for Options ---
  const calculateResult = (rate, contribution) => {
     // Simplified FV calc
     const months = years * 12;
     const principal = metrics.patrimonioInvestido;
     let fv = principal * Math.pow(1 + rate, months) + 
           contribution * ((Math.pow(1 + rate, months) - 1) / rate);
     return fv;
  };

  const options = [
    {
        id: 1,
        title: "Melhorar Rentabilidade",
        subtitle: "Eficiência de Carteira",
        icon: TrendingUp,
        description: "Rebalancear para buscar ativos com maior potencial de retorno ajustado ao risco.",
        changes: `Rentabilidade: ${(metrics.currentMonthlyRate || 0.7).toFixed(1)}% → 1.3% a.m.`,
        finalVal: calculateResult(0.013, metrics.monthlyContribution),
        probabilidade: 78,
        metas: `${goalsAnalysis.length} de ${goalsAnalysis.length}`
    },
    {
        id: 2,
        title: "Aumentar Aporte Mensal",
        subtitle: "Esforço de Poupança",
        icon: Wallet,
        description: "Aumentar seu compromisso mensal em 50% através de novas receitas ou cortes.",
        changes: `Aporte: ${formatCurrency(metrics.monthlyContribution)} → ${formatCurrency(metrics.monthlyContribution * 1.5)}`,
        finalVal: calculateResult((metrics.currentMonthlyRate || 0.7)/100, metrics.monthlyContribution * 1.5),
        probabilidade: 75,
        metas: `${goalsAnalysis.length} de ${goalsAnalysis.length}`
    }
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
        <motion.div 
           initial={{ opacity: 0, scale: 0.95, y: 20 }}
           animate={{ opacity: 1, scale: 1, y: 0 }}
           exit={{ opacity: 0, scale: 0.95, y: 20 }}
           transition={{ duration: 0.3 }}
           className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] shadow-2xl overflow-hidden flex flex-col"
        >
          
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-emerald-50/50 sticky top-0 z-10 backdrop-blur-md">
            <div>
              <div className="flex items-center gap-2 mb-1">
                 <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-0 shadow-sm">Estratégia Eficiente</Badge>
                 <span className="text-xs text-slate-500 font-medium bg-white px-2 py-0.5 rounded-full border border-slate-200">{years} Anos</span>
              </div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Caminho Otimizado</h2>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-slate-200 transition-colors">
              <X className="w-5 h-5 text-slate-500" />
            </Button>
          </div>

          <ScrollArea className="flex-1 overflow-y-auto bg-slate-50/30">
            <div className="p-6 space-y-6">
              
              <p className="text-slate-600 text-sm leading-relaxed max-w-2xl">
                  Pequenos ajustes hoje geram grandes diferenças no futuro. Selecione uma estratégia abaixo para ver o impacto detalhado.
              </p>

              <div className="space-y-4">
                {options.map((option) => (
                    <Card 
                        key={option.id}
                        className={cn(
                            "group border-2 transition-all duration-300 overflow-hidden cursor-pointer bg-white hover:shadow-md",
                            selectedOption === option.id ? "border-emerald-500 ring-4 ring-emerald-50" : "border-slate-100 hover:border-emerald-200"
                        )}
                        onClick={() => setSelectedOption(selectedOption === option.id ? null : option.id)}
                    >
                        <div className="p-5">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-4">
                                    <div className={cn(
                                        "p-3 rounded-xl transition-colors",
                                        selectedOption === option.id ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500 group-hover:bg-emerald-50 group-hover:text-emerald-600"
                                    )}>
                                        <option.icon size={24} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-900 text-lg">{option.title}</h3>
                                        <p className="text-sm text-slate-500">{option.subtitle}</p>
                                    </div>
                                </div>
                                <div className="text-slate-400 group-hover:text-emerald-600 transition-colors">
                                    {selectedOption === option.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                </div>
                            </div>

                            <AnimatePresence>
                                {selectedOption === option.id && (
                                    <motion.div 
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.3 }}
                                        className="overflow-hidden"
                                    >
                                        <div className="pt-6 border-t border-slate-100 mt-5 space-y-5">
                                            
                                            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-sm text-slate-700">
                                                <span className="font-semibold text-emerald-700">Ação Recomendada:</span> {option.description}
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="space-y-1">
                                                    <p className="text-xs font-semibold text-slate-400 uppercase">Impacto Financeiro</p>
                                                    <p className="text-sm font-medium text-slate-900">{option.changes}</p>
                                                </div>
                                                <div className="space-y-1">
                                                     <p className="text-xs font-semibold text-slate-400 uppercase">Metas Atingidas</p>
                                                     <div className="flex items-center gap-2">
                                                         <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">{option.metas}</Badge>
                                                         <span className="text-xs text-slate-500">Probabilidade: {option.probabilidade}%</span>
                                                     </div>
                                                </div>
                                            </div>

                                            <div className="bg-gradient-to-r from-emerald-50 to-white border border-emerald-100 p-4 rounded-xl flex items-center justify-between">
                                                <div>
                                                    <p className="text-xs text-emerald-600 font-bold uppercase mb-1">Resultado Projetado</p>
                                                    <p className="text-2xl font-bold text-slate-900">{formatCurrency(option.finalVal)}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-xs text-slate-400 mb-1">Ganho vs Atual</p>
                                                    <p className="text-lg font-bold text-emerald-600">+{formatCurrency(option.finalVal - currentVal)}</p>
                                                </div>
                                            </div>

                                            <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-sm">
                                                Simular Esta Estratégia
                                            </Button>

                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </Card>
                ))}
              </div>

            </div>
          </ScrollArea>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}