import React, { useState } from 'react';
import { X, Zap, Home, TrendingUp, DollarSign, ArrowRight, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { calcularValorFuturo } from '@/hooks/useResumoFinanceiro';

export default function ModalCaminhoAcelerado({ isOpen, onClose, data, years }) {
  const [selectedOption, setSelectedOption] = useState(null);

  if (!isOpen) return null;

  const { metrics, currentVal } = data;

  const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(val);

  // --- Task 3: Use Centralized Calculations ---
  const calculateResult = (rate, contribution, initialBoost = 0) => {
     const months = years * 12;
     const principal = metrics.patrimonioInvestido + initialBoost;
     return calcularValorFuturo(principal, rate, months, contribution);
  };

  const options = [
    {
        id: 1,
        title: "Vender Imóvel Imobilizado",
        subtitle: "Liquidez Imediata",
        icon: Home,
        // Task 4: Amber/Orange Theme
        color: "text-amber-600",
        bgColor: "bg-amber-100",
        borderColor: "border-amber-200",
        hoverBorder: "hover:border-amber-300",
        risk: "Médio",
        riskColor: "text-yellow-600 bg-yellow-50 border-yellow-200",
        action: "Venda de ativo físico e reinvestimento em portfólio diversificado.",
        impact: "Aporte Único Imediato: +R$ 100.000,00",
        finalVal: calculateResult((metrics.currentMonthlyRate || 0.7)/100, metrics.monthlyContribution, 100000),
        probabilidade: 88
    },
    {
        id: 2,
        title: "Alavancagem Inteligente",
        subtitle: "Maximização de Retorno",
        icon: TrendingUp,
        // Task 4: Amber/Orange Theme
        color: "text-amber-700",
        bgColor: "bg-amber-100",
        borderColor: "border-amber-200",
        hoverBorder: "hover:border-amber-300",
        risk: "Alto",
        riskColor: "text-red-600 bg-red-50 border-red-200",
        warning: true,
        action: "Utilização de crédito estruturado para aumentar exposição a ativos.",
        impact: "Aporte Alavancado: +R$ 150.000,00",
        finalVal: calculateResult((metrics.currentMonthlyRate || 0.7)/100, metrics.monthlyContribution, 150000),
        probabilidade: 95
    },
    {
        id: 3,
        title: "Aumentar Aporte Mensal (2x)",
        subtitle: "Esforço Máximo",
        icon: DollarSign,
        // Task 4: Amber/Orange Theme
        color: "text-yellow-600",
        bgColor: "bg-yellow-100",
        borderColor: "border-yellow-200",
        hoverBorder: "hover:border-yellow-300",
        risk: "Baixo",
        riskColor: "text-emerald-600 bg-emerald-50 border-emerald-200",
        action: "Duplicar o valor investido mensalmente através de novas rendas.",
        impact: `Novo Aporte: ${formatCurrency(metrics.monthlyContribution * 2)}`,
        finalVal: calculateResult((metrics.currentMonthlyRate || 0.7)/100, metrics.monthlyContribution * 2, 0),
        probabilidade: 92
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
           className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] shadow-2xl overflow-hidden flex flex-col"
        >
          
          {/* Header Task 4: Amber */}
          <div className="flex items-center justify-between p-6 border-b border-amber-100 bg-amber-50/50 sticky top-0 z-10 backdrop-blur-md">
            <div>
              <div className="flex items-center gap-2 mb-1">
                 <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-200 border-0 shadow-sm flex gap-1">
                    <Zap size={12} fill="currentColor"/> Alta Performance
                 </Badge>
                 <span className="text-xs text-slate-500 font-medium bg-white px-2 py-0.5 rounded-full border border-slate-200">{years} Anos</span>
              </div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Caminho Acelerado</h2>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-slate-200 transition-colors">
              <X className="w-5 h-5 text-slate-500" />
            </Button>
          </div>

          <ScrollArea className="flex-1 overflow-y-auto bg-slate-50/30">
            <div className="p-6 space-y-6">
              
              <div className="bg-amber-50 border-l-4 border-amber-600 p-4 rounded-r-lg text-sm text-amber-900 mb-6">
                  <p className="leading-relaxed font-medium">
                      Estratégias agressivas para quem tem pressa. Estas opções envolvem maior esforço, risco ou mudanças estruturais no patrimônio, mas oferecem o maior potencial de retorno.
                  </p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {options.map((option) => (
                    <Card 
                        key={option.id}
                        className={cn(
                            "group border-2 transition-all duration-300 overflow-hidden cursor-pointer bg-white hover:shadow-lg",
                            // Task 4: Amber selection ring
                            selectedOption === option.id ? `border-amber-500 ring-4 ring-amber-50` : `border-slate-100 ${option.hoverBorder}`
                        )}
                        onClick={() => setSelectedOption(selectedOption === option.id ? null : option.id)}
                    >
                        <div className="p-5">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-4">
                                    <div className={cn("p-3 rounded-xl transition-colors", option.bgColor, option.color)}>
                                        <option.icon size={24} />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-bold text-slate-900 text-lg">{option.title}</h3>
                                            <Badge variant="outline" className={cn("text-[10px] uppercase font-bold px-1.5 py-0 h-5", option.riskColor)}>
                                                Risco {option.risk}
                                            </Badge>
                                        </div>
                                        <p className="text-sm text-slate-500">{option.subtitle}</p>
                                    </div>
                                </div>
                                <div className="text-slate-400 group-hover:text-amber-600 transition-colors">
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
                                            
                                            {option.warning && (
                                                <div className="bg-red-50 border border-red-100 p-3 rounded-lg flex gap-2 items-start text-sm text-red-700">
                                                    <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                                                    <p>Esta estratégia envolve riscos significativos. Certifique-se de consultar um especialista antes de prosseguir.</p>
                                                </div>
                                            )}

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="space-y-4">
                                                    <div>
                                                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ação</span>
                                                        <p className="text-sm font-medium text-slate-900 mt-1">{option.action}</p>
                                                    </div>
                                                    <div>
                                                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Impacto</span>
                                                        <p className="text-sm font-medium text-slate-900 mt-1">{option.impact}</p>
                                                    </div>
                                                </div>
                                                
                                                <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex flex-col justify-between">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <span className="text-xs font-bold text-amber-700 uppercase">Resultado</span>
                                                        <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-0">
                                                            Prob. {option.probabilidade}%
                                                        </Badge>
                                                    </div>
                                                    <p className="text-2xl font-bold text-slate-900">{formatCurrency(option.finalVal)}</p>
                                                    <div className="mt-2 text-xs text-slate-500 flex justify-between">
                                                        <span>Ganho Adicional</span>
                                                        <span className="font-bold text-emerald-600">+{formatCurrency(option.finalVal - currentVal)}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-2">
                                                <div className="flex items-center gap-2">
                                                    <Badge className="bg-slate-100 text-slate-600 hover:bg-slate-200">3 de 3 Metas</Badge>
                                                    <span className="text-xs text-slate-400">Cobertura Total</span>
                                                </div>
                                                {/* Task 4: Amber Button */}
                                                <Button className="bg-amber-600 hover:bg-amber-700 text-white font-semibold shadow-sm">
                                                    Simular Aceleração
                                                </Button>
                                            </div>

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