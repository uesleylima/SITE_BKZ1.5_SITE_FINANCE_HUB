import React, { useState, useEffect } from 'react';
import { LifeBuoy, Clock, Users, Plus, Minus, Umbrella, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { useNavigate } from 'react-router-dom';

export default function ProtecaoSection({ family, financas, metrics }) {
  const { toast } = useToast();
  const navigate = useNavigate();

  // Basic Financial Data
  const monthlyExpenses = Number(financas?.custo_vida_mensal || 0);
  const liquidAssets = Number(metrics?.patrimonioInvestido || 0); // Using invested assets as liquid for calculation
  const totalPatrimony = Number(metrics?.patrimonioTotal || 0);

  // --- Task 3: Reserva de Emergência State ---
  // Default to 6, try to load from financas.dados_detalhados if available
  const [mesesEmergencia, setMesesEmergencia] = useState(
      financas?.dados_detalhados?.meses_reserva_preferencia || 6
  );

  // --- Task 4: Proteção Familiar State ---
  const [mesesCobertura, setMesesCobertura] = useState(60); // Default 5 years (60 months)
  const [seguroVidaAtual, setSeguroVidaAtual] = useState(
      financas?.dados_detalhados?.seguro_vida_valor || 0
  );

  const handleMesesEmergenciaChange = (delta) => {
      const newVal = mesesEmergencia + delta;
      if (newVal >= 3 && newVal <= 24) {
          setMesesEmergencia(newVal);
      }
  };

  const savePreferences = async () => {
      if (!financas?.id) return;
      
      const newDetails = {
          ...financas.dados_detalhados,
          meses_reserva_preferencia: mesesEmergencia,
          seguro_vida_valor: parseFloat(seguroVidaAtual)
      };

      try {
          const { error } = await supabase
              .from('financas_pessoais')
              .update({ dados_detalhados: newDetails })
              .eq('id', financas.id);

          if (error) throw error;
          
          toast({
              title: "Preferências salvas",
              description: "Suas configurações de proteção foram atualizadas.",
          });
      } catch (err) {
          console.error("Erro ao salvar:", err);
          toast({
              title: "Erro ao salvar",
              description: "Não foi possível atualizar suas preferências.",
              variant: "destructive"
          });
      }
  };

  // Debounce save for inputs
  useEffect(() => {
      const timer = setTimeout(() => {
          if (financas?.id) savePreferences();
      }, 1000);
      return () => clearTimeout(timer);
  }, [mesesEmergencia, seguroVidaAtual]);


  // Calculations
  const reservaNecessaria = monthlyExpenses * mesesEmergencia;
  const reservaProgress = reservaNecessaria > 0 ? Math.min(100, Math.round((liquidAssets / reservaNecessaria) * 100)) : 0;

  // Task 2: Autonomia Financeira (Years of life covered by patrimony)
  const annualCost = monthlyExpenses * 12;
  const autonomyYears = annualCost > 0 ? (totalPatrimony / annualCost) : 0;
  const targetAutonomy = 20; // 20 years reference
  const autonomyProgress = Math.min(100, (autonomyYears / targetAutonomy) * 100);

  // Task 4: Necessidade Líquida
  const capitalNecessario = monthlyExpenses * mesesCobertura;
  const necessidadeLiquida = Math.max(0, capitalNecessario - liquidAssets - seguroVidaAtual);

  const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-6">
       <div className="flex items-center gap-3 mb-4">
          <div className="bg-indigo-100 p-2 rounded-lg">
             <ShieldCheck className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
              <h2 className="text-2xl font-bold text-slate-900">Segurança e Proteção</h2>
              <p className="text-slate-500 text-sm">Blindagem do seu patrimônio e tranquilidade familiar.</p>
          </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: Reserva de Emergência */}
          <Card className="flex flex-col border-slate-200 shadow-sm hover:shadow-md transition-shadow">
             <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                   <div className="bg-blue-100 p-2.5 rounded-lg text-blue-600">
                      <LifeBuoy className="w-5 h-5" />
                   </div>
                   <CardTitle className="text-base font-bold text-slate-900">Reserva de Emergência</CardTitle>
                </div>
             </CardHeader>
             <CardContent className="flex-1 space-y-5">
                
                {/* Stepper Control */}
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 block">Meses de Cobertura</label>
                    <div className="flex items-center justify-between">
                        <Button 
                            variant="outline" size="icon" className="h-8 w-8 bg-white"
                            onClick={() => handleMesesEmergenciaChange(-1)}
                            disabled={mesesEmergencia <= 3}
                        >
                            <Minus size={14} />
                        </Button>
                        <span className="font-bold text-lg text-slate-900 w-12 text-center">{mesesEmergencia}</span>
                        <Button 
                            variant="outline" size="icon" className="h-8 w-8 bg-white"
                            onClick={() => handleMesesEmergenciaChange(1)}
                            disabled={mesesEmergencia >= 24}
                        >
                            <Plus size={14} />
                        </Button>
                    </div>
                </div>

                {/* Calculation Display */}
                <div className="bg-blue-50 border-l-4 border-blue-500 p-3 rounded-r-lg">
                    <p className="text-xs text-blue-700 font-bold uppercase mb-1">Meta Calculada</p>
                    <p className="text-xl font-extrabold text-slate-900">{formatCurrency(reservaNecessaria)}</p>
                </div>

                {/* Progress */}
                <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium text-slate-600">
                        <span>Cobertura Atual</span>
                        <span>{reservaProgress}%</span>
                    </div>
                    <Progress value={reservaProgress} className="h-2" />
                    <p className="text-xs text-slate-400">Baseado em ativos líquidos disponíveis.</p>
                </div>

             </CardContent>
          </Card>

          {/* Card 2: Autonomia Financeira */}
          <Card className="flex flex-col border-slate-200 shadow-sm hover:shadow-md transition-shadow">
             <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                   <div className="bg-emerald-100 p-2.5 rounded-lg text-emerald-600">
                      <Clock className="w-5 h-5" />
                   </div>
                   <CardTitle className="text-base font-bold text-slate-900">Autonomia Financeira</CardTitle>
                </div>
             </CardHeader>
             <CardContent className="flex-1 space-y-6">
                 
                 <div className="text-center py-2">
                     <p className="text-4xl font-extrabold text-slate-900">{autonomyYears.toFixed(1)} <span className="text-lg font-medium text-slate-400">anos</span></p>
                     <p className="text-sm text-slate-500 mt-1">de liberdade mantendo o padrão atual</p>
                 </div>

                 <div className="space-y-4">
                     <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 flex justify-between items-center">
                         <span className="text-sm text-slate-600">Custo Anual</span>
                         <span className="font-bold text-slate-900">{formatCurrency(annualCost)}</span>
                     </div>
                     
                     <div className="space-y-2">
                        <div className="flex justify-between text-xs font-bold uppercase tracking-wide">
                            <span className="text-emerald-700">Progresso da Meta</span>
                            <span className="text-slate-600">{autonomyProgress.toFixed(0)}%</span>
                        </div>
                        <Progress value={autonomyProgress} className="h-2.5 bg-slate-100" indicatorClassName="bg-emerald-500" />
                        <div className="flex justify-between text-xs text-slate-400 pt-1">
                            <span>Atual: {autonomyYears.toFixed(1)} anos</span>
                            <span>Alvo: {targetAutonomy} anos</span>
                        </div>
                     </div>
                 </div>

             </CardContent>
          </Card>

          {/* Card 3: Proteção Familiar */}
          <Card className="flex flex-col border-slate-200 shadow-sm hover:shadow-md transition-shadow">
             <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                   <div className="bg-purple-100 p-2.5 rounded-lg text-purple-600">
                      <Users className="w-5 h-5" />
                   </div>
                   <CardTitle className="text-base font-bold text-slate-900">Proteção Familiar</CardTitle>
                </div>
             </CardHeader>
             <CardContent className="flex-1 space-y-4">
                
                {/* Stepper Control for Cobertura - FIXED LAYOUT */}
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 block">Período de Cobertura</label>
                    <div className="flex items-center justify-between gap-2 md:gap-3">
                        <Button 
                            variant="outline" size="icon" className="h-8 w-8 bg-white flex-shrink-0"
                            onClick={() => setMesesCobertura(Math.max(12, mesesCobertura - 12))}
                            disabled={mesesCobertura <= 12}
                        >
                            <Minus size={14} />
                        </Button>
                        <div className="text-center flex-1">
                             <span className="font-bold text-lg text-slate-900 block leading-tight">{mesesCobertura} meses</span>
                             <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider block">{(mesesCobertura / 12).toFixed(0)} anos</span>
                        </div>
                        <Button 
                            variant="outline" size="icon" className="h-8 w-8 bg-white flex-shrink-0"
                            onClick={() => setMesesCobertura(Math.min(240, mesesCobertura + 12))}
                            disabled={mesesCobertura >= 240}
                        >
                            <Plus size={14} />
                        </Button>
                    </div>
                </div>

                {/* Additional Input */}
                <div className="pt-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Seguro Vida Atual</label>
                    <Input 
                        type="number" 
                        value={seguroVidaAtual} 
                        onChange={(e) => setSeguroVidaAtual(Number(e.target.value))}
                        className="h-8 bg-white font-medium"
                        placeholder="0.00"
                    />
                </div>

                {/* Calculation Transparent Logic */}
                <div className="text-xs text-slate-500 space-y-1 px-1 mt-1">
                    <div className="flex justify-between">
                        <span>Capital Necessário:</span>
                        <span>{formatCurrency(capitalNecessario)}</span>
                    </div>
                    <div className="flex justify-between text-red-400">
                        <span>(-) Ativos Líquidos:</span>
                        <span>-{formatCurrency(liquidAssets)}</span>
                    </div>
                    <div className="flex justify-between text-red-400">
                        <span>(-) Seguro Atual:</span>
                        <span>-{formatCurrency(seguroVidaAtual)}</span>
                    </div>
                </div>

                {/* Necessidade Líquida Result */}
                <div className="bg-purple-50 border-l-4 border-purple-500 p-3 rounded-r-lg mt-2">
                    <div className="flex justify-between items-end">
                        <div>
                            <p className="text-xs text-purple-700 font-bold uppercase">Necessidade Líquida</p>
                            <p className="text-lg font-extrabold text-slate-900">{formatCurrency(necessidadeLiquida)}</p>
                        </div>
                    </div>
                </div>

                {/* CTA */}
                <Button 
                    className="w-full bg-slate-900 hover:bg-slate-800 text-xs h-9 mt-2"
                    onClick={() => navigate('/seguros')}
                >
                    <Umbrella className="w-3 h-3 mr-2" />
                    Contratar Proteção
                </Button>

             </CardContent>
          </Card>

       </div>
    </div>
  );
}