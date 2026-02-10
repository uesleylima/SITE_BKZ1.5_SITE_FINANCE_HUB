import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Target, Zap, TrendingUp, DollarSign, Calculator, 
  CheckCircle, ArrowRight, Save, PieChart, AlertCircle, Shield, Briefcase
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';

const InvestorAvatar = ({ user }) => {
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Data State
  const [avatarData, setAvatarData] = useState({
    // Step 1: Identity
    avatar_name: '',
    motto: '',
    // Step 2: Purpose & Dream
    purpose: '',
    dream: '',
    dream_cost: 0,
    dream_timeline: '5', // years
    // Step 3: Financial X-Ray
    monthly_income: 0,
    monthly_costs: 0,
    current_patrimony: 0,
    // Step 4: Profile
    risk_tolerance: 'Moderado',
    investment_horizon: 'Médio Prazo',
    investment_style: '', // We will try to load this or derive it
  });

  // Derived state for diagnosis
  const [diagnosis, setDiagnosis] = useState(null);
  const [activeCarteiraData, setActiveCarteiraData] = useState(null);

  useEffect(() => {
    if (user) {
      loadAvatarData();
    }
  }, [user]);

  // When reaching step 6 (Diagnosis), fetch the detailed carteira data based on selected style
  useEffect(() => {
      if (step === 6 && avatarData.investment_style) {
          fetchCarteiraDetails(avatarData.investment_style);
      }
  }, [step, avatarData.investment_style]);

  const loadAvatarData = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('investor_avatars')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setAvatarData(prev => ({ ...prev, ...data }));
        // If all fields are filled, we might be able to jump to diagnosis or fill steps
        // For now, let's keep user at step 1 or where they left off if we implemented step tracking
      }
    } catch (error) {
      console.error('Error loading avatar:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCarteiraDetails = async (styleName) => {
      try {
          const { data, error } = await supabase
            .from('carteiras_recomendadas')
            .select('*')
            .eq('carteira_tipo', styleName)
            .order('data_relatorio', { ascending: false })
            .limit(1)
            .maybeSingle();
            
          if (!error && data) {
              setActiveCarteiraData(data);
          } else {
              // Fallback default structure if no data in DB yet
              setActiveCarteiraData(null); 
          }
      } catch (err) {
          console.error("Error fetching carteira details:", err);
      }
  };

  const handleInputChange = (field, value) => {
    setAvatarData(prev => ({ ...prev, [field]: value }));
  };

  const calculateFinancialHealth = () => {
    const savings = Number(avatarData.monthly_income) - Number(avatarData.monthly_costs);
    const savingsRate = avatarData.monthly_income > 0 ? (savings / avatarData.monthly_income) * 100 : 0;
    
    // Simple feasibility check
    const months = Number(avatarData.dream_timeline) * 12;
    const totalPotentialSavings = savings * months;
    const needed = Number(avatarData.dream_cost);
    const gap = needed - (Number(avatarData.current_patrimony) + totalPotentialSavings);
    const isFeasible = gap <= 0;

    return {
      savings,
      savingsRate,
      isFeasible,
      gap,
      projectedTotal: Number(avatarData.current_patrimony) + totalPotentialSavings
    };
  };

  const determineProfile = () => {
      // Very simple logic to suggest a profile if one isn't set
      if (avatarData.investment_style) return avatarData.investment_style;

      const risk = avatarData.risk_tolerance;
      if (risk === 'Conservador') return 'Conservadora';
      if (risk === 'Moderado') return 'Moderada';
      if (risk === 'Agressivo') return 'Agressiva';
      return 'Moderada'; // Default
  };

  const saveData = async (goToNextStep = true) => {
    try {
      setLoading(true);
      
      const dataToSave = { ...avatarData, user_id: user.id };
      
      // If we are at the step before diagnosis, calculate and save derived style
      if (step === 5) {
          dataToSave.investment_style = determineProfile();
          setAvatarData(prev => ({...prev, investment_style: dataToSave.investment_style}));
      }

      const { error } = await supabase
        .from('investor_avatars')
        .upsert(dataToSave, { onConflict: 'user_id' });

      if (error) throw error;

      if (goToNextStep) {
        setStep(prev => prev + 1);
      } else {
        toast({ title: "Salvo com sucesso!", className: "bg-green-600 text-white" });
      }

    } catch (error) {
      console.error('Error saving:', error);
      toast({ title: "Erro ao salvar", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const renderProgressBar = () => {
    return (
      <div className="w-full h-2 bg-slate-100 rounded-full mb-8 overflow-hidden">
        <div 
          className="h-full bg-blue-600 transition-all duration-500" 
          style={{ width: `${(step / 6) * 100}%` }}
        />
      </div>
    );
  };

  // --- Step Components ---

  const Step1Identity = () => (
    <div className="space-y-6 animate-in slide-in-from-right-4">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold mb-2">Quem é o seu Avatar?</h2>
        <p className="text-slate-500">Vamos dar um nome e um lema para sua versão investidora.</p>
      </div>
      
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Nome do Avatar</Label>
          <Input 
            placeholder="Ex: O Construtor de Futuro" 
            value={avatarData.avatar_name}
            onChange={(e) => handleInputChange('avatar_name', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Lema Financeiro</Label>
          <Input 
            placeholder="Ex: Devagar e sempre se vai ao longe" 
            value={avatarData.motto}
            onChange={(e) => handleInputChange('motto', e.target.value)}
          />
        </div>
      </div>
    </div>
  );

  const Step2Dream = () => (
    <div className="space-y-6 animate-in slide-in-from-right-4">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold mb-2">Qual é o seu Grande Objetivo?</h2>
        <p className="text-slate-500">O que te motiva a investir todos os meses?</p>
      </div>
      
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Seu Sonho Principal</Label>
          <Input 
            placeholder="Ex: Comprar uma casa na praia" 
            value={avatarData.dream}
            onChange={(e) => handleInputChange('dream', e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
            <Label>Quanto custa? (R$)</Label>
            <Input 
                type="number"
                placeholder="0.00" 
                value={avatarData.dream_cost}
                onChange={(e) => handleInputChange('dream_cost', e.target.value)}
            />
            </div>
            <div className="space-y-2">
            <Label>Em quantos anos?</Label>
            <Select value={String(avatarData.dream_timeline)} onValueChange={(v) => handleInputChange('dream_timeline', v)}>
                <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="1">1 ano</SelectItem>
                    <SelectItem value="3">3 anos</SelectItem>
                    <SelectItem value="5">5 anos</SelectItem>
                    <SelectItem value="10">10 anos</SelectItem>
                    <SelectItem value="20">20+ anos</SelectItem>
                </SelectContent>
            </Select>
            </div>
        </div>
      </div>
    </div>
  );

  const Step3Finance = () => (
    <div className="space-y-6 animate-in slide-in-from-right-4">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold mb-2">Raio-X Financeiro</h2>
        <p className="text-slate-500">Para traçar a rota, precisamos saber onde você está.</p>
      </div>
      
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Renda Mensal Líquida (R$)</Label>
          <Input 
            type="number"
            value={avatarData.monthly_income}
            onChange={(e) => handleInputChange('monthly_income', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Custos Mensais (R$)</Label>
          <Input 
            type="number"
            value={avatarData.monthly_costs}
            onChange={(e) => handleInputChange('monthly_costs', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Patrimônio Atual Investido (R$)</Label>
          <Input 
            type="number"
            value={avatarData.current_patrimony}
            onChange={(e) => handleInputChange('current_patrimony', e.target.value)}
          />
        </div>
      </div>
    </div>
  );

  const Step4Profile = () => (
    <div className="space-y-6 animate-in slide-in-from-right-4">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold mb-2">Seu Perfil de Investidor</h2>
        <p className="text-slate-500">Como você lida com riscos e oscilações?</p>
      </div>
      
      <div className="space-y-6">
        <div className="space-y-3">
            <Label>Tolerância a Risco</Label>
            <RadioGroup value={avatarData.risk_tolerance} onValueChange={(v) => handleInputChange('risk_tolerance', v)} className="flex flex-col gap-2">
                <div className="flex items-center space-x-2 border p-3 rounded-lg hover:bg-slate-50 cursor-pointer">
                    <RadioGroupItem value="Conservador" id="r1" />
                    <Label htmlFor="r1" className="cursor-pointer font-normal flex-1">
                        <strong>Conservador:</strong> Priorizo segurança, aceito rentabilidade menor.
                    </Label>
                </div>
                <div className="flex items-center space-x-2 border p-3 rounded-lg hover:bg-slate-50 cursor-pointer">
                    <RadioGroupItem value="Moderado" id="r2" />
                    <Label htmlFor="r2" className="cursor-pointer font-normal flex-1">
                         <strong>Moderado:</strong> Aceito alguma oscilação em troca de mais retorno.
                    </Label>
                </div>
                <div className="flex items-center space-x-2 border p-3 rounded-lg hover:bg-slate-50 cursor-pointer">
                    <RadioGroupItem value="Agressivo" id="r3" />
                    <Label htmlFor="r3" className="cursor-pointer font-normal flex-1">
                        <strong>Agressivo/Arrojado:</strong> Busco o máximo retorno no longo prazo, mesmo com volatilidade.
                    </Label>
                </div>
            </RadioGroup>
        </div>
      </div>
    </div>
  );

  const Step5Review = () => {
    const health = calculateFinancialHealth();
    
    return (
        <div className="space-y-6 animate-in slide-in-from-right-4">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold mb-2">Análise Preliminar</h2>
            <p className="text-slate-500">Baseado no que você nos contou...</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
              <Card className="bg-slate-50 border-none">
                  <CardContent className="p-4 text-center">
                      <p className="text-xs text-slate-500 uppercase">Capacidade de Poupança</p>
                      <p className={`text-2xl font-bold ${health.savings > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          R$ {health.savings.toFixed(2)}
                      </p>
                      <p className="text-xs text-slate-400">/mês ({health.savingsRate.toFixed(1)}%)</p>
                  </CardContent>
              </Card>
              <Card className="bg-slate-50 border-none">
                  <CardContent className="p-4 text-center">
                      <p className="text-xs text-slate-500 uppercase">Projeção {avatarData.dream_timeline} anos</p>
                      <p className="text-2xl font-bold text-blue-600">
                          R$ {health.projectedTotal.toLocaleString('pt-BR')}
                      </p>
                      <p className="text-xs text-slate-400">Sem juros compostos</p>
                  </CardContent>
              </Card>
          </div>
    
          <div className={`p-4 rounded-lg border ${health.isFeasible ? 'bg-green-50 border-green-200' : 'bg-amber-50 border-amber-200'}`}>
              <div className="flex gap-3">
                  {health.isFeasible ? <CheckCircle className="text-green-600" /> : <AlertCircle className="text-amber-600" />}
                  <div>
                      <h4 className="font-bold text-sm">{health.isFeasible ? "Objetivo Atingível!" : "Atenção Necessária"}</h4>
                      <p className="text-sm text-slate-600 mt-1">
                          {health.isFeasible 
                            ? `Nesse ritmo, você deve alcançar seu sonho de R$ ${Number(avatarData.dream_cost).toLocaleString()}!`
                            : `Faltariam cerca de R$ ${health.gap.toLocaleString()} para seu sonho. Vamos ajustar sua carteira para rentabilizar melhor?`
                          }
                      </p>
                  </div>
              </div>
          </div>
        </div>
      );
  };

  const Step6Diagnosis = () => {
      // Use real data from Supabase if available, otherwise use defaults based on type
      const allocation = activeCarteiraData || {
          // Defaults based on profile if no DB data
          renda_fixa_posfixado: avatarData.investment_style === 'Agressiva' ? 10 : 40,
          renda_fixa_prefixado: avatarData.investment_style === 'Agressiva' ? 5 : 20,
          renda_fixa_inflacao: avatarData.investment_style === 'Agressiva' ? 15 : 20,
          multimercado: avatarData.investment_style === 'Agressiva' ? 20 : 10,
          renda_variavel: avatarData.investment_style === 'Agressiva' ? 30 : 5,
          imobiliario_fii: avatarData.investment_style === 'Agressiva' ? 15 : 5,
          internacional: avatarData.investment_style === 'Agressiva' ? 5 : 0,
          alternativos_outros: 0
      };

      const hasRealData = !!activeCarteiraData;

      return (
        <div className="space-y-6 animate-in zoom-in-95 duration-500">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center p-3 bg-blue-100 dark:bg-blue-900 rounded-full mb-4">
                <User className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
            <h2 className="text-3xl font-bold mb-2">Olá, {avatarData.avatar_name}!</h2>
            <p className="text-slate-500 text-lg">Seu perfil ideal é: <strong className="text-blue-600">{avatarData.investment_style}</strong></p>
          </div>

          <Card className="border-2 border-blue-100 dark:border-blue-900 shadow-lg">
              <CardHeader className="bg-slate-50 dark:bg-slate-900 border-b pb-4">
                  <CardTitle className="flex justify-between items-center">
                      <span>Alocação Recomendada</span>
                      {hasRealData ? (
                           <span className="text-xs font-normal px-2 py-1 bg-green-100 text-green-700 rounded-full flex items-center gap-1">
                               <CheckCircle className="w-3 h-3"/> Dados Atualizados
                           </span>
                      ) : (
                           <span className="text-xs font-normal px-2 py-1 bg-amber-100 text-amber-700 rounded-full flex items-center gap-1">
                               <AlertCircle className="w-3 h-3"/> Alocação Padrão
                           </span>
                      )}
                  </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                   {/* Renda Fixa Group */}
                   <div className="space-y-3">
                       <h4 className="text-sm font-bold text-slate-500 uppercase flex items-center gap-2">
                           <Shield className="w-4 h-4"/> Renda Fixa
                       </h4>
                       <div className="grid grid-cols-3 gap-2 text-center">
                           <div className="bg-blue-50 p-2 rounded">
                               <div className="text-lg font-bold text-blue-700">{Number(allocation.renda_fixa_posfixado).toFixed(0)}%</div>
                               <div className="text-xs text-blue-600">Pós</div>
                           </div>
                           <div className="bg-blue-50 p-2 rounded">
                               <div className="text-lg font-bold text-blue-700">{Number(allocation.renda_fixa_prefixado).toFixed(0)}%</div>
                               <div className="text-xs text-blue-600">Pré</div>
                           </div>
                           <div className="bg-blue-50 p-2 rounded">
                               <div className="text-lg font-bold text-blue-700">{Number(allocation.renda_fixa_inflacao).toFixed(0)}%</div>
                               <div className="text-xs text-blue-600">IPCA+</div>
                           </div>
                       </div>
                   </div>

                   {/* Renda Variável Group */}
                   <div className="space-y-3 pt-2 border-t">
                       <h4 className="text-sm font-bold text-slate-500 uppercase flex items-center gap-2">
                           <TrendingUp className="w-4 h-4"/> Renda Variável & Diversificação
                       </h4>
                       <div className="space-y-2">
                           {[
                               { label: 'Multimercado', val: allocation.multimercado, color: 'bg-purple-500' },
                               { label: 'Ações (Bolsa)', val: allocation.renda_variavel, color: 'bg-green-500' },
                               { label: 'FIIs (Imóveis)', val: allocation.imobiliario_fii, color: 'bg-orange-500' },
                               { label: 'Internacional', val: allocation.internacional, color: 'bg-indigo-500' },
                           ].map((item, idx) => (
                               Number(item.val) > 0 && (
                                   <div key={idx} className="flex items-center gap-3">
                                       <div className={`w-2 h-2 rounded-full ${item.color}`} />
                                       <span className="flex-1 text-sm font-medium">{item.label}</span>
                                       <span className="font-bold text-sm">{Number(item.val).toFixed(0)}%</span>
                                       <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                                           <div className={`h-full ${item.color}`} style={{ width: `${item.val}%` }} />
                                       </div>
                                   </div>
                               )
                           ))}
                       </div>
                   </div>
              </CardContent>
          </Card>

          <div className="flex gap-4">
              <Button className="w-full" variant="outline" onClick={() => setStep(1)}>Refazer Avatar</Button>
              <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={() => window.location.href = `/para-carteiras?filter=${avatarData.investment_style}`}>
                  Ver Detalhes da Carteira
              </Button>
          </div>
        </div>
      );
  };

  return (
    <div className="max-w-2xl mx-auto py-10 px-4">
        {renderProgressBar()}
        
        <Card className="min-h-[400px] flex flex-col justify-between shadow-xl">
            <CardContent className="pt-6">
                {step === 1 && <Step1Identity />}
                {step === 2 && <Step2Dream />}
                {step === 3 && <Step3Finance />}
                {step === 4 && <Step4Profile />}
                {step === 5 && <Step5Review />}
                {step === 6 && <Step6Diagnosis />}
            </CardContent>
            
            <CardFooter className="flex justify-between border-t p-6 bg-slate-50 dark:bg-slate-900 rounded-b-xl">
                {step > 1 && step < 6 && (
                    <Button variant="ghost" onClick={() => setStep(prev => prev - 1)}>
                        Voltar
                    </Button>
                )}
                {step < 5 && (
                    <Button className="ml-auto" onClick={() => saveData(true)} disabled={loading}>
                        {loading ? 'Salvando...' : 'Próximo'} <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                )}
                {step === 5 && (
                    <Button className="ml-auto w-full bg-blue-600 hover:bg-blue-700 text-white" onClick={() => saveData(true)} disabled={loading}>
                        {loading ? 'Gerando Diagnóstico...' : 'Gerar Meu Diagnóstico'} <Zap className="ml-2 w-4 h-4" />
                    </Button>
                )}
            </CardFooter>
        </Card>
    </div>
  );
};

export default InvestorAvatar;