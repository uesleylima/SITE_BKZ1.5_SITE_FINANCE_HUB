
import React, { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Check, ChevronRight, Heart, ArrowLeft, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { saudeFamiliaService } from '@/services/saudeFamiliaService';
import { useToast } from '@/components/ui/use-toast';

const StepIndicator = ({ currentStep }) => (
  <div className="flex items-center justify-between mb-8 px-4">
    {[1, 2, 3, 4].map((step) => (
      <div key={step} className="flex flex-col items-center relative z-10">
        <div 
          className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
            step <= currentStep 
              ? 'sf-step-active shadow-lg' 
              : 'sf-step-inactive'
          }`}
        >
          {step < currentStep ? <Check size={20} /> : step}
        </div>
        <span className={`text-xs mt-2 font-medium ${step <= currentStep ? 'text-blue-500' : 'sf-text-secondary'}`}>
           {step === 1 ? 'Perfil' : step === 2 ? 'Tipo' : step === 3 ? 'Detalhes' : 'Extras'}
        </span>
      </div>
    ))}
    {/* Progress Bar Line */}
    <div className="absolute top-5 left-0 w-full h-0.5 sf-wizard-line-bg -z-0">
      <div 
        className="h-full bg-blue-600 transition-all duration-500" 
        style={{ width: `${((currentStep - 1) / 3) * 100}%` }}
      />
    </div>
  </div>
);

export default function PlanoSaudeWizard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);
  
  const [formData, setFormData] = useState({
    city: '',
    state: '',
    titular_age: '',
    dependents_count: 0,
    dependents_ages: [],
    plan_type: 'individual',
    accommodation: 'enfermaria',
    copay: 'sim',
    monthly_budget: '',
    hospital_preferences: '',
    expected_usage: 'medio'
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleDependentAgeChange = (index, value) => {
    const newAges = [...formData.dependents_ages];
    newAges[index] = value;
    setFormData(prev => ({ ...prev, dependents_ages: newAges }));
  };

  const updateDependentsCount = (count) => {
    const num = parseInt(count) || 0;
    const newAges = Array(num).fill('').map((_, i) => formData.dependents_ages[i] || '');
    setFormData(prev => ({ ...prev, dependents_count: num, dependents_ages: newAges }));
  };

  const nextStep = () => setStep(prev => prev + 1);
  const prevStep = () => setStep(prev => prev - 1);

  const handleSubmit = async () => {
    setLoading(true);
    try {
       await saudeFamiliaService.saveHealthPlanPreferences(user.id, formData);
       setCompleted(true);
       toast({ title: "Sucesso!", description: "Suas preferências foram salvas." });
    } catch (error) {
       console.error(error);
       toast({ variant: "destructive", title: "Erro", description: "Falha ao salvar preferências." });
    } finally {
       setLoading(false);
    }
  };

  if (completed) {
    return (
      <DashboardLayout>
        <div className="sf-bg-page min-h-screen p-6">
          <div className="max-w-4xl mx-auto space-y-8">
             <div className="text-center space-y-4 mb-10">
                <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto">
                   <Check size={32} />
                </div>
                <h2 className="text-3xl font-bold sf-text-primary">Diagnóstico Concluído!</h2>
                <p className="sf-text-secondary">Com base no seu perfil, selecionamos as melhores opções.</p>
             </div>

             <h3 className="text-xl font-bold sf-text-primary mb-6">Top 3 Recomendações</h3>
             
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                   <div key={i} className="sf-card rounded-xl p-6 flex flex-col">
                      <div className="mb-4">
                         <span className="text-xs font-bold bg-blue-500/20 text-blue-500 px-2 py-1 rounded">
                            {i === 1 ? 'Melhor Custo-Benefício' : i === 2 ? 'Mais Completo' : 'Opção Econômica'}
                         </span>
                      </div>
                      <h4 className="text-lg font-bold sf-text-primary mb-2">SulAmérica {i === 1 ? 'Direto' : i === 2 ? 'Exato' : 'Clássico'}</h4>
                      <div className="text-2xl font-bold sf-text-primary mb-4">
                         R$ {(800 * i).toLocaleString('pt-BR')}<span className="text-sm sf-text-secondary font-normal">/mês</span>
                      </div>
                      <ul className="space-y-2 mb-6 text-sm sf-text-secondary flex-grow">
                         <li className="flex items-center gap-2"><Check size={14} className="text-green-500"/> Coparticipação {i===2 ? 'Zero' : '30%'}</li>
                         <li className="flex items-center gap-2"><Check size={14} className="text-green-500"/> Acomodação {i===2 ? 'Apto' : 'Enfermaria'}</li>
                         <li className="flex items-center gap-2"><Check size={14} className="text-green-500"/> Abrangência Nacional</li>
                      </ul>
                      <div className="space-y-2 mt-auto">
                         <Button className="w-full sf-btn-primary">Solicitar Cotação</Button>
                         <Button variant="outline" className="w-full sf-btn-outline">Comparar</Button>
                      </div>
                   </div>
                ))}
             </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="sf-bg-page min-h-screen p-6">
        <div className="max-w-2xl mx-auto py-10 relative">
          <h1 className="text-3xl font-bold sf-text-primary mb-8 text-center">Configurar Plano de Saúde</h1>
          
          <StepIndicator currentStep={step} />

          <div className="sf-card rounded-2xl p-8 shadow-2xl">
            
            {/* Step 1: Localização & Perfil */}
            {step === 1 && (
               <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <h2 className="text-xl font-semibold sf-text-primary mb-4">Localização & Perfil</h2>
                  <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <Label className="sf-text-secondary">Cidade</Label>
                        <Input 
                          value={formData.city} 
                          onChange={(e) => handleInputChange('city', e.target.value)} 
                          placeholder="Ex: São Paulo" 
                          className="sf-input"
                        />
                     </div>
                     <div className="space-y-2">
                        <Label className="sf-text-secondary">Estado (UF)</Label>
                        <Input 
                          value={formData.state} 
                          onChange={(e) => handleInputChange('state', e.target.value)} 
                          placeholder="SP" 
                          maxLength={2}
                          className="sf-input"
                        />
                     </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <Label className="sf-text-secondary">Idade do Titular</Label>
                        <Input 
                           type="number"
                           value={formData.titular_age} 
                           onChange={(e) => handleInputChange('titular_age', e.target.value)} 
                           className="sf-input"
                        />
                     </div>
                     <div className="space-y-2">
                        <Label className="sf-text-secondary">Nº de Dependentes</Label>
                        <Input 
                           type="number"
                           value={formData.dependents_count} 
                           onChange={(e) => updateDependentsCount(e.target.value)} 
                           className="sf-input"
                        />
                     </div>
                  </div>
                  {formData.dependents_count > 0 && (
                     <div className="space-y-3 p-4 bg-slate-800/10 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
                        <Label className="sf-text-secondary">Idades dos Dependentes</Label>
                        <div className="grid grid-cols-3 gap-3">
                           {formData.dependents_ages.map((age, i) => (
                              <Input 
                                 key={i}
                                 type="number" 
                                 placeholder={`Dep. ${i+1}`}
                                 value={age}
                                 onChange={(e) => handleDependentAgeChange(i, e.target.value)}
                                 className="sf-input h-9"
                              />
                           ))}
                        </div>
                     </div>
                  )}
               </div>
            )}

            {/* Step 2: Tipo de Plano */}
            {step === 2 && (
               <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <h2 className="text-xl font-semibold sf-text-primary mb-4">Tipo de Plano</h2>
                  <RadioGroup value={formData.plan_type} onValueChange={(v) => handleInputChange('plan_type', v)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     {['Individual', 'Familiar', 'Adesão', 'Empresarial'].map((type) => (
                        <div key={type} className={`flex items-center space-x-2 border rounded-xl p-4 cursor-pointer transition-all ${formData.plan_type === type.toLowerCase() ? 'bg-blue-500/10 border-blue-500' : 'sf-bg-input border-transparent hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
                           <RadioGroupItem value={type.toLowerCase()} id={type} className="text-blue-500 border-slate-400" />
                           <Label htmlFor={type} className="flex-1 cursor-pointer sf-text-primary font-medium">{type}</Label>
                        </div>
                     ))}
                  </RadioGroup>
               </div>
            )}

            {/* Step 3: Preferências */}
            {step === 3 && (
               <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <h2 className="text-xl font-semibold sf-text-primary mb-4">Preferências</h2>
                  
                  <div className="space-y-3">
                     <Label className="sf-text-secondary">Acomodação</Label>
                     <RadioGroup value={formData.accommodation} onValueChange={(v) => handleInputChange('accommodation', v)} className="flex gap-4">
                        {['Enfermaria', 'Apartamento', 'Indiferente'].map(opt => (
                           <div key={opt} className="flex items-center space-x-2">
                              <RadioGroupItem value={opt.toLowerCase()} id={opt} className="text-blue-500 border-slate-400" />
                              <Label htmlFor={opt} className="sf-text-primary">{opt}</Label>
                           </div>
                        ))}
                     </RadioGroup>
                  </div>

                  <div className="space-y-3">
                     <Label className="sf-text-secondary">Aceita Coparticipação?</Label>
                     <RadioGroup value={formData.copay} onValueChange={(v) => handleInputChange('copay', v)} className="flex gap-4">
                        {['Sim', 'Não', 'Indiferente'].map(opt => (
                           <div key={opt} className="flex items-center space-x-2">
                              <RadioGroupItem value={opt.toLowerCase()} id={`copay-${opt}`} className="text-blue-500 border-slate-400" />
                              <Label htmlFor={`copay-${opt}`} className="sf-text-primary">{opt}</Label>
                           </div>
                        ))}
                     </RadioGroup>
                  </div>

                  <div className="space-y-2">
                     <Label className="sf-text-secondary">Orçamento Mensal Estimado</Label>
                     <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 sf-text-muted">R$</span>
                        <Input 
                           type="number"
                           value={formData.monthly_budget} 
                           onChange={(e) => handleInputChange('monthly_budget', e.target.value)} 
                           className="sf-input pl-10"
                           placeholder="0,00"
                        />
                     </div>
                  </div>
               </div>
            )}

            {/* Step 4: Extras */}
            {step === 4 && (
               <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <h2 className="text-xl font-semibold sf-text-primary mb-4">Informações Adicionais</h2>
                  
                  <div className="space-y-3">
                     <Label className="sf-text-secondary">Preferência de Hospitais / Laboratórios</Label>
                     <Textarea 
                        value={formData.hospital_preferences}
                        onChange={(e) => handleInputChange('hospital_preferences', e.target.value)}
                        placeholder="Ex: Prefiro Hospital Albert Einstein, Sírio Libanês..."
                        className="sf-input min-h-[100px]"
                     />
                  </div>

                  <div className="space-y-3">
                     <Label className="sf-text-secondary">Uso Esperado</Label>
                     <RadioGroup value={formData.expected_usage} onValueChange={(v) => handleInputChange('expected_usage', v)} className="flex gap-4">
                        {['Baixo', 'Médio', 'Alto'].map(opt => (
                           <div key={opt} className="flex items-center space-x-2">
                              <RadioGroupItem value={opt.toLowerCase()} id={`usage-${opt}`} className="text-blue-500 border-slate-400" />
                              <Label htmlFor={`usage-${opt}`} className="sf-text-primary">{opt}</Label>
                           </div>
                        ))}
                     </RadioGroup>
                  </div>
               </div>
            )}

            {/* Footer Actions */}
            <div className="flex justify-between mt-10 pt-6 border-t border-slate-200 dark:border-slate-800">
               <Button 
                  variant="ghost" 
                  onClick={prevStep} 
                  disabled={step === 1 || loading}
                  className="sf-text-secondary hover:sf-text-primary hover:bg-slate-100 dark:hover:bg-slate-800"
               >
                  <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
               </Button>
               
               {step < 4 ? (
                  <Button onClick={nextStep} className="sf-btn-primary">
                     Próximo <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
               ) : (
                  <Button onClick={handleSubmit} disabled={loading} className="bg-green-600 hover:bg-green-500 text-white">
                     {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
                     Finalizar Diagnóstico
                  </Button>
               )}
            </div>

          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
