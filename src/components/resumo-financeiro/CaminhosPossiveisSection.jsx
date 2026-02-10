import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ArrowRight, TrendingUp, Zap, BarChart3, Info, DollarSign, Percent } from 'lucide-react';
import { ModalCaminhoAtual, ModalCaminhoOtimizado, ModalCaminhoAcelerado } from './modais';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { calcularValorFuturo, calcularGanhoTotal, calcularCrescimento } from '@/hooks/useResumoFinanceiro';

export default function CaminhosPossiveisSection({ 
  metrics, 
  goalsAnalysis,
  taxaAtual = 0.008,
  taxaOtimizada = 0.013,
  taxaAcelerada = 0.014
}) {
  const [horizon, setHorizon] = useState(10); // 5, 10, 15 years
  const [selectedPath, setSelectedPath] = useState(null); // 'atual', 'otimizada', 'acelerada'

  const calculateFinancialMetrics = (principal, monthlyRate, contribution, months) => {
      const fv = calcularValorFuturo(principal, monthlyRate, months, contribution);
      const totalGain = calcularGanhoTotal(fv, principal, contribution, months);
      const growthPercentage = calcularCrescimento(fv, principal, contribution, months);

      return { fv, totalGain, growthPercentage };
  };

  const months = horizon * 12;
  const contribution = metrics?.monthlyContribution || 0;
  const principal = metrics?.patrimonioInvestido || 0;

  // Scenario 1: Atual (Using editable prop rate)
  const atualMetrics = calculateFinancialMetrics(principal, taxaAtual, contribution, months);

  // Scenario 2: Otimizado (Using editable prop rate)
  const otimizadoMetrics = calculateFinancialMetrics(principal, taxaOtimizada, contribution * 1.3, months);

  // Scenario 3: Acelerado (Using editable prop rate)
  const aceleradoMetrics = calculateFinancialMetrics(principal, taxaAcelerada, contribution * 1.5, months);

  const goalsDue = (goalsAnalysis || []).filter(g => g.monthsToDeadline <= months);
  const totalNeeded = goalsDue.reduce((acc, g) => acc + Number(g.targetValue || 0), 0);
  
  const getProbability = (projected) => {
      if(totalNeeded <= 0) return 99;
      const ratio = projected / totalNeeded;
      if (ratio >= 1.5) return 99;
      if (ratio >= 1) return 85 + Math.round((ratio - 1) * 10);
      return Math.min(80, Math.round(ratio * 80));
  };

  const probAtual = getProbability(atualMetrics.fv);
  const probOtimizada = Math.max(probAtual + 15, getProbability(otimizadoMetrics.fv));
  const probAcelerada = Math.max(probOtimizada + 10, getProbability(aceleradoMetrics.fv));

  const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(val);

  const paths = [
    {
      id: 'atual',
      title: "Caminho Atual",
      subtitle: "Cenário Base",
      icon: BarChart3,
      description: "Seguindo sua trajetória atual sem alterações.",
      metrics: atualMetrics,
      probability: probAtual,
      rentabilidade: (taxaAtual * 100).toFixed(2),
      aporte: contribution,
      accentColor: 'var(--primary)',
      lightBg: 'var(--primary-light)',
      borderColor: 'var(--primary)'
    },
    {
      id: 'otimizada',
      title: "Caminho Otimizado",
      subtitle: "Estratégia Eficiente",
      icon: TrendingUp,
      description: "Melhorias de alocação e leve aumento de aporte.",
      metrics: otimizadoMetrics,
      probability: probOtimizada,
      rentabilidade: (taxaOtimizada * 100).toFixed(2),
      aporte: contribution * 1.3,
      accentColor: 'var(--success)',
      lightBg: 'var(--success-light)',
      borderColor: 'var(--success)'
    },
    {
      id: 'acelerada',
      title: "Caminho Acelerado",
      subtitle: "Alta Performance",
      icon: Zap,
      description: "Máxima eficiência com estratégias avançadas.",
      metrics: aceleradoMetrics,
      probability: probAcelerada,
      rentabilidade: (taxaAcelerada * 100).toFixed(2),
      aporte: contribution * 1.5,
      accentColor: 'var(--warning)',
      lightBg: 'var(--warning-light)',
      borderColor: 'var(--warning)'
    }
  ];

  const modalData = useMemo(() => ({
      metrics,
      goalsAnalysis,
      currentVal: atualMetrics.fv,
      optimizedVal: otimizadoMetrics.fv,
      acceleratedVal: aceleradoMetrics.fv,
      currentRate: taxaAtual * 100,
      optimizedRate: taxaOtimizada * 100,
      acceleratedRate: taxaAcelerada * 100,
      contribution
  }), [metrics, goalsAnalysis, atualMetrics, otimizadoMetrics, aceleradoMetrics, taxaAtual, taxaOtimizada, taxaAcelerada, contribution]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2" style={{ color: 'var(--text)' }}>
                Caminhos Possíveis
                <Info size={16} style={{ color: 'var(--text-muted)' }} className="cursor-help" />
            </h2>
            <p className="mt-1" style={{ color: 'var(--text-2)' }}>Simule onde você pode chegar ajustando sua estratégia.</p>
          </div>
          
          <div className="p-1 rounded-lg border flex items-center gap-1" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
             {[5, 10, 15].map(year => (
                 <button 
                    key={year}
                    onClick={() => setHorizon(year)}
                    className={cn(
                      "px-4 py-1.5 text-sm font-medium rounded-md transition-all duration-200"
                    )}
                    style={{
                      backgroundColor: horizon === year ? 'var(--primary)' : 'transparent',
                      color: horizon === year ? '#ffffff' : 'var(--text-2)'
                    }}
                 >
                    {year} Anos
                 </button>
             ))}
          </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {paths.map((path, idx) => (
          <motion.div
            key={path.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="h-full"
          >
            <Card 
              className={cn(
                "flex flex-col border-2 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl overflow-hidden h-full group relative"
              )}
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: selectedPath === path.id ? path.accentColor : 'var(--border)',
                borderWidth: selectedPath === path.id ? '2px' : '1px'
              }}
            >
              <div className="h-2 w-full absolute top-0 left-0" style={{ backgroundColor: path.accentColor }} />
              
              <CardHeader className="pb-4 pt-6">
                <div className="flex justify-between items-start mb-4">
                   <div className="p-3 rounded-2xl shadow-sm ring-1 ring-inset" 
                        style={{ backgroundColor: 'var(--bg)', color: path.accentColor, borderColor: 'var(--border)' }}>
                      <path.icon size={24} strokeWidth={2.5} />
                   </div>
                   <Badge className="border-0 font-bold px-3 py-1 text-xs uppercase tracking-wide"
                          style={{ backgroundColor: path.lightBg, color: path.accentColor }}>
                      {path.subtitle}
                   </Badge>
                </div>
                <CardTitle className="text-2xl font-bold leading-tight" style={{ color: 'var(--text)' }}>{path.title}</CardTitle>
                <p className="text-sm mt-2 font-medium" style={{ color: 'var(--text-2)' }}>{path.description}</p>
              </CardHeader>

              <CardContent className="flex-1 space-y-6">
                 
                 {/* Main Metric */}
                 <div className="p-4 rounded-xl border shadow-sm" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
                     <p className="text-xs uppercase tracking-wider font-bold mb-1" style={{ color: 'var(--text-muted)' }}>Patrimônio em {horizon} anos</p>
                     <p className="text-3xl font-extrabold tracking-tight truncate" style={{ color: path.accentColor }}>
                        {formatCurrency(path.metrics.fv)}
                     </p>
                 </div>

                 {/* New Metrics: Ganho Total & Crescimento */}
                 <div className="grid grid-cols-2 gap-3">
                     <div className="p-3 rounded-lg border" style={{ backgroundColor: 'var(--bg-2)', borderColor: 'var(--border)' }}>
                         <div className="flex items-center gap-1.5 mb-1.5">
                             <DollarSign size={14} style={{ color: 'var(--text-muted)' }} />
                             <p className="text-xs font-bold uppercase" style={{ color: 'var(--text-2)' }}>Ganho Total</p>
                         </div>
                         <p className="text-sm font-bold truncate" title={formatCurrency(path.metrics.totalGain)} style={{ color: 'var(--text)' }}>
                            {formatCurrency(path.metrics.totalGain)}
                         </p>
                     </div>
                     <div className="p-3 rounded-lg border" style={{ backgroundColor: 'var(--bg-2)', borderColor: 'var(--border)' }}>
                         <div className="flex items-center gap-1.5 mb-1.5">
                             <Percent size={14} style={{ color: 'var(--text-muted)' }} />
                             <p className="text-xs font-bold uppercase" style={{ color: 'var(--text-2)' }}>Crescimento</p>
                         </div>
                         <p className="text-sm font-bold flex items-center gap-1" style={{ color: 'var(--success)' }}>
                            +{path.metrics.growthPercentage.toFixed(0)}%
                            <TrendingUp size={12} />
                         </p>
                     </div>
                 </div>

                 {/* Detailed Metrics Grid */}
                 <div className="grid grid-cols-2 gap-4 text-sm px-1">
                     <div>
                         <p className="text-xs mb-1 font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>Rentabilidade</p>
                         <p className="font-bold text-base" style={{ color: 'var(--text)' }}>{path.rentabilidade}% <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>a.m.</span></p>
                     </div>
                     <div>
                         <p className="text-xs mb-1 font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>Aporte Mensal</p>
                         <p className="font-bold text-base truncate" style={{ color: 'var(--text)' }}>{formatCurrency(path.aporte)}</p>
                     </div>
                 </div>

                 {/* Probability Bar */}
                 <div className="space-y-2 pt-2">
                     <div className="flex justify-between text-xs font-bold uppercase tracking-wide">
                         <span style={{ color: 'var(--text-muted)' }}>Probabilidade de Sucesso</span>
                         <span style={{ color: path.accentColor }}>{path.probability}%</span>
                     </div>
                     <Progress value={path.probability} className="h-2.5" style={{ backgroundColor: 'var(--bg)' }} indicatorClassName={path.id === 'atual' ? 'bg-blue-600' : path.id === 'otimizada' ? 'bg-emerald-600' : 'bg-amber-600'} />
                 </div>

              </CardContent>

              <CardFooter className="pt-2 pb-6 px-6">
                <Button 
                  className={cn(
                    "w-full group font-bold shadow-none transition-all duration-300 py-6 hover:brightness-95"
                  )}
                  style={{ backgroundColor: path.lightBg, color: path.accentColor }}
                  variant="secondary"
                  onClick={() => setSelectedPath(path.id)}
                >
                  Ver Detalhes <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        ))}
      </div>

      <ModalCaminhoAtual 
        isOpen={selectedPath === 'atual'} 
        onClose={() => setSelectedPath(null)} 
        data={modalData}
        years={horizon}
      />
      <ModalCaminhoOtimizado 
        isOpen={selectedPath === 'otimizada'} 
        onClose={() => setSelectedPath(null)} 
        data={modalData}
        years={horizon}
      />
      <ModalCaminhoAcelerado 
        isOpen={selectedPath === 'acelerada'} 
        onClose={() => setSelectedPath(null)} 
        data={modalData}
        years={horizon}
      />

    </div>
  );
}