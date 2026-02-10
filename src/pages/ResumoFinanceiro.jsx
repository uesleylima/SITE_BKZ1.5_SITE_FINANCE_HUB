import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import DashboardLayout from '@/components/DashboardLayout';
import { useResumoFinanceiro } from '@/hooks/useResumoFinanceiro';
import { useResumoConsolidadoR1 } from '@/hooks/useResumoConsolidadoR1';
import { Loader2, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

// Sections
import BigNumbersSection from '@/components/resumo-financeiro/BigNumbersSection';
import MetasSection from '@/components/resumo-financeiro/MetasSection';
import GraficoProjecaoSection from '@/components/resumo-financeiro/GraficoProjecaoSection';
import AnaliseViabilidadeSection from '@/components/resumo-financeiro/AnaliseViabilidadeSection';
import CaminhosPossiveisSection from '@/components/resumo-financeiro/CaminhosPossiveisSection';
import ProtecaoSection from '@/components/resumo-financeiro/ProtecaoSection';
import PlanoPersonalizadoSection from '@/components/resumo-financeiro/PlanoPersonalizadoSection';
import ProximosPassosSection from '@/components/resumo-financeiro/ProximosPassosSection';

export default function ResumoFinanceiro() {
  // Use setAporteMensal from hook to control state
  const {
    data,
    loading,
    error,
    setAporteMensal,
    refetch
  } = useResumoFinanceiro();

  // Canonical Resumo Hook
  const { resumo: resumoR1 } = useResumoConsolidadoR1();

  // State for editable rates (percentages)
  const [rates, setRates] = useState({
    atual: 0.8,
    otimizada: 1.3,
    acelerada: 1.4
  });

  // Update 'atual' rate when data loads
  useEffect(() => {
    if (data?.metrics?.currentMonthlyRate) {
      setRates(prev => ({
        ...prev,
        atual: parseFloat(data.metrics.currentMonthlyRate.toFixed(2))
      }));
    }
  }, [data]);

  const handleRateChange = (type, value) => {
    setRates(prev => ({
      ...prev,
      [type]: value
    }));
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="min-h-screen flex flex-col items-center justify-center gap-4">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
          <p className="text-slate-500 animate-pulse">Carregando seu panorama financeiro...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-8">
           <AlertCircle className="w-12 h-12 text-red-500" />
           <h2 className="text-xl font-semibold text-slate-800">Erro ao carregar dados</h2>
           <p className="text-slate-600 text-center max-w-md">
             Não foi possível conectar ao servidor. Verifique sua conexão ou tente novamente mais tarde.
           </p>
           <p className="text-sm text-slate-400 font-mono bg-slate-100 p-2 rounded">
             {(error && (error.message || String(error))) || "Erro desconhecido"}
           </p>
           <Button onClick={() => refetch()} variant="outline">
             Tentar Novamente
           </Button>
        </div>
      </DashboardLayout>
    );
  }

  // Ensure data exists before rendering
  if (!data) {
    return (
      <DashboardLayout>
        <div className="min-h-screen flex flex-col items-center justify-center gap-4">
          <p className="text-slate-500">Nenhum dado encontrado.</p>
          <Button onClick={() => refetch()} variant="outline">
             Recarregar
           </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Helmet>
        <title>Resumo Geral - BKZ Capital</title>
      </Helmet>
      
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 w-full">
        <div className="max-w-[1400px] mx-auto p-6 md:p-8 space-y-16 pb-24 animate-in fade-in duration-700">
            
            {/* Header Introduction */}
            <Card className="rounded-xl bg-card shadow border border-slate-100 transition-all duration-300 hover:shadow-lg hover:border-slate-200">
              <CardContent className="p-6 md:p-8">
                <div className="space-y-3">
                    <p className="text-cyan-600 text-xs font-semibold uppercase tracking-wider">RESUMO FINANCEIRO</p>
                    <h1 className="text-3xl md:text-4xl font-bold text-slate-900 text-left">Resumo Consolidado</h1>
                    <p className="text-base md:text-lg text-slate-600 leading-relaxed text-left max-w-2xl">
                        Uma visão unificada de onde você está, para onde está indo e como chegar lá mais rápido.
                        Este resumo conecta seus ativos, receitas e objetivos em um único plano de ação.
                    </p>
                </div>
              </CardContent>
            </Card>

            {/* 1. Big Numbers - with Fallback Prop Explicitly Named */}
            <section>
                <BigNumbersSection resumo={resumoR1} metricsFallback={data.metrics} /> {/* Prop name changed to metricsFallback */}
            </section>

            {/* 2. Goals Grid */}
            <section>
                <MetasSection goals={data.goalsAnalysis} metrics={data.metrics} />
            </section>

            {/* 3. Projection Chart & Controls */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <GraficoProjecaoSection 
                      metrics={data.metrics} 
                      goals={data.goalsAnalysis} 
                      financas={data.financas} 
                      setAporteMensal={setAporteMensal} 
                      rates={rates} 
                      onRateChange={handleRateChange} 
                    />
                </div>
                <div className="lg:col-span-1">
                    <AnaliseViabilidadeSection goalsAnalysis={data.goalsAnalysis} metrics={data.metrics} rates={rates} />
                </div>
            </section>

            {/* 4. Caminhos Possíveis */}
            <section>
                <CaminhosPossiveisSection metrics={data.metrics} goalsAnalysis={data.goalsAnalysis} taxaAtual={rates.atual / 100} taxaOtimizada={rates.otimizada / 100} taxaAcelerada={rates.acelerada / 100} />
            </section>

            {/* 5. Protection & Personalized Plan */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <ProtecaoSection family={data.family} financas={data.financas} metrics={data.metrics} />
                <PlanoPersonalizadoSection goalsAnalysis={data.goalsAnalysis} metrics={data.metrics} financas={data.financas} />
            </section>

            {/* 6. Next Steps */}
            <section>
                <ProximosPassosSection />
            </section>

        </div>
      </div>
    </DashboardLayout>
  );
}