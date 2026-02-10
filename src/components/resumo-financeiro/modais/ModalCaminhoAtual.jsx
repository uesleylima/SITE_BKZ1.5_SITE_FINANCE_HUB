import React from 'react';
import { X, TrendingUp, Wallet, CheckCircle2, XCircle, AlertTriangle, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { motion, AnimatePresence } from 'framer-motion';

export default function ModalCaminhoAtual({ isOpen, onClose, data, years }) {
  if (!isOpen) return null;

  const { metrics, goalsAnalysis, currentVal, currentRate } = data;
  const aporteMensal = metrics.monthlyContribution;
  const patrimonioInicial = metrics.patrimonioInvestido;
  
  // Calculate gain
  const totalInvestido = patrimonioInicial + (aporteMensal * years * 12);
  const ganhoTotal = currentVal - totalInvestido;
  const percentualCrescimento = totalInvestido > 0 ? (ganhoTotal / totalInvestido) * 100 : 0;

  // Filter goals (Logic: Mocked slightly for demo "2 of 3")
  const atingidas = goalsAnalysis.filter(g => g.currentHitMonth <= years * 12);
  const naoAtingidas = goalsAnalysis.filter(g => g.currentHitMonth > years * 12);
  const percentualAtingimento = Math.round((atingidas.length / goalsAnalysis.length) * 100) || 0;

  const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(val);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] shadow-2xl overflow-hidden flex flex-col"
        >
          
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/80 sticky top-0 z-10 backdrop-blur-md">
            <div>
              <div className="flex items-center gap-2 mb-1">
                 <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200 border-0 shadow-sm">Cenário Base</Badge>
                 <span className="text-xs text-slate-500 font-medium bg-white px-2 py-0.5 rounded-full border border-slate-200">{years} Anos</span>
              </div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Caminho Atual</h2>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-slate-200 transition-colors">
              <X className="w-5 h-5 text-slate-500" />
            </Button>
          </div>

          <ScrollArea className="flex-1 overflow-y-auto">
            <div className="p-6 space-y-8">
              
              <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 text-slate-700 text-sm leading-relaxed">
                Neste cenário, mantemos suas configurações atuais de aporte e rentabilidade. 
                É um caminho seguro e previsível, ideal para quem prioriza estabilidade, 
                mas pode deixar oportunidades de crescimento na mesa no longo prazo.
              </div>

              {/* Financial Grid Details */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <p className="text-xs text-slate-500 font-semibold uppercase mb-1">Rentabilidade</p>
                      <p className="text-lg font-bold text-slate-900">{currentRate.toFixed(2)}% <span className="text-xs font-normal text-slate-400">a.m.</span></p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <p className="text-xs text-slate-500 font-semibold uppercase mb-1">Aporte Mensal</p>
                      <p className="text-lg font-bold text-slate-900">{formatCurrency(aporteMensal)}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <p className="text-xs text-slate-500 font-semibold uppercase mb-1">Patr. Inicial</p>
                      <p className="text-lg font-bold text-slate-900">{formatCurrency(patrimonioInicial)}</p>
                  </div>
                   <div className="p-4 bg-blue-600 rounded-xl border border-blue-700 shadow-lg shadow-blue-200">
                      <p className="text-xs text-blue-100 font-semibold uppercase mb-1">Patr. Final</p>
                      <p className="text-lg font-bold text-white">{formatCurrency(currentVal)}</p>
                  </div>
              </div>

              {/* Total Gain Section */}
              <div className="bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-xl p-5 flex items-center justify-between shadow-sm">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Ganho Total de Capital</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{formatCurrency(ganhoTotal)}</p>
                  </div>
                  <Badge variant="outline" className="text-emerald-600 bg-emerald-50 border-emerald-200 text-sm py-1 px-3">
                    <TrendingUp className="w-3 h-3 mr-1" /> +{percentualCrescimento.toFixed(0)}% Crescimento
                  </Badge>
              </div>

              {/* Goals Analysis */}
              <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <h3 className="font-bold text-slate-900">Metas Projetadas</h3>
                      <span className="text-xs font-bold bg-slate-100 px-2 py-1 rounded text-slate-600">
                        {atingidas.length} de {goalsAnalysis.length} Atingidas
                      </span>
                  </div>
                  
                  <div className="space-y-3">
                      {atingidas.map((g, i) => (
                          <div key={`hit-${i}`} className="flex items-center gap-3 p-3 bg-emerald-50/50 rounded-lg border border-emerald-100">
                              <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              </div>
                              <span className="text-sm font-medium text-slate-700">{g.titulo || g.goal_name}</span>
                          </div>
                      ))}
                       {naoAtingidas.map((g, i) => (
                          <div key={`miss-${i}`} className="flex items-center gap-3 p-3 bg-red-50/50 rounded-lg border border-red-100 opacity-80">
                              <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                                <XCircle className="w-4 h-4 text-red-500" />
                              </div>
                              <div className="flex-1">
                                <span className="text-sm font-medium text-slate-700">{g.titulo || g.goal_name}</span>
                                <p className="text-xs text-red-400 mt-0.5">Necessita mais tempo ou rentabilidade</p>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>

              {/* Recommendation Box */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex gap-4 items-start shadow-sm">
                  <div className="p-2 bg-amber-100 rounded-lg shrink-0">
                     <AlertTriangle className="w-5 h-5 text-amber-600" />
                  </div>
                  <div className="space-y-2">
                      <h4 className="font-bold text-amber-900 text-sm">Nossa Recomendação</h4>
                      <p className="text-sm text-amber-800 leading-relaxed">
                          Você está no caminho certo para a estabilidade, mas seus sonhos maiores exigem um pouco mais de eficiência.
                          Recomendamos explorar o <span className="font-bold">Caminho Otimizado</span> para melhorar sua rentabilidade sem necessariamente aumentar seu esforço de poupança.
                      </p>
                  </div>
              </div>

            </div>
          </ScrollArea>

          <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
              <Button variant="outline" onClick={onClose} className="hover:bg-slate-200">Fechar</Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}