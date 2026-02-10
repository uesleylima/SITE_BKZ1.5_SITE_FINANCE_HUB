
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useToast } from '@/components/ui/use-toast';
import { seuInvestimentosService } from '@/services/seuInvestimentosService';
import { Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Import Phases
import SeuInvestimentosFase1 from './phases/SeuInvestimentosFase1';
import SeuInvestimentosFase2 from './phases/SeuInvestimentosFase2';
import SeuInvestimentosFase3 from './phases/SeuInvestimentosFase3';
import SeuInvestimentosFase4 from './phases/SeuInvestimentosFase4';
import ReconciliadorReceitasNegociosPhase from './reconciliation/ReconciliadorReceitasNegociosPhase';
import SeuInvestimentosFase5 from './phases/SeuInvestimentosFase5';
import SeuInvestimentosFase6 from './phases/SeuInvestimentosFase6';

// Import Layout Components
import SeuInvestimentosHeader from './SeuInvestimentosHeader';
import SeuInvestimentosStepper from './SeuInvestimentosStepper';
import { PHASES } from '@/hooks/useSeuInvestimentosPhases';

export default function SeuInvestimentosContainer() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  
  // Consolidated Data State
  const [investmentsData, setInvestmentsData] = useState({
    perfil: {},
    instituicoes: [],
    carteiras: {},
    negocios: [],
    imoveis: [],
    resumo: {},
    renda: {}, // Added for Reconciliation
    outrasRendas: [], // Added for Reconciliation
    receitasFuturas: [] // Added for Reconciliation
  });

  // Load Data
  useEffect(() => {
    if (user) {
      loadAllPhases();
    }
  }, [user]);

  const loadAllPhases = async () => {
    setLoading(true);
    try {
      // Updated service call to fetch everything including Understanding You data
      const data = await seuInvestimentosService.loadAllPhases(user.id);
      
      if (data) {
        setInvestmentsData({
          perfil: data.fase_1_perfil || {},
          instituicoes: data.fase_2_instituicoes || [],
          carteiras: data.fase_3_carteiras || {},
          negocios: data.fase_4_negocios || [],
          imoveis: data.fase_5_imoveis || [],
          resumo: data.fase_6_resumo || {},
          renda: data.renda || {},
          outrasRendas: data.outrasRendas || [],
          receitasFuturas: data.receitasFuturas || []
        });

        // Determine current phase based on data
        let phase = 0;
        if (data.fase_atual) {
             // Map fase_atual from DB (which might be 1-based or different logic)
             // PHASES array has 7 items now. 
             // We cap it at PHASES.length - 1
             phase = Math.max(0, Math.min(data.fase_atual - 1, PHASES.length - 1));
        }
        setCurrentPhaseIndex(phase);
      }
    } catch (error) {
      console.error("Error loading investments data:", error);
      toast({
        title: "Erro ao carregar dados",
        description: "Não foi possível carregar seus investimentos. Tente recarregar a página.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // --- State Management Functions ---

  const updateFormData = (section, field, value) => {
    setInvestmentsData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const addListItem = (listName, item) => {
    const newItem = { ...item, id: crypto.randomUUID() };
    setInvestmentsData(prev => ({
      ...prev,
      [listName]: [...(prev[listName] || []), newItem]
    }));
  };

  const removeListItem = (listName, itemId) => {
    const newList = (investmentsData[listName] || []).filter(i => i.id !== itemId);
    setInvestmentsData(prev => ({
      ...prev,
      [listName]: newList
    }));
  };

  const updateListItem = (listName, itemId, field, value) => {
    const newList = (investmentsData[listName] || []).map(item => 
      item.id === itemId ? { ...item, [field]: value } : item
    );
    setInvestmentsData(prev => ({
      ...prev,
      [listName]: newList
    }));
  };

  // --- Navigation ---

  const handleNext = async () => {
    // Save logic per phase before advancing
    try {
        if (currentPhaseIndex === 3) { // Fase 4 (Negocios)
            await seuInvestimentosService.saveFase4(user.id, investmentsData.negocios, true);
        } else if (currentPhaseIndex === 4) { // Fase 4.5 (Reconciliador) -> Handled inside component usually, but ensures flow
            // The component handles its own saving of Receitas Futuras table
        } else if (currentPhaseIndex === 5) { // Fase 5 (Imoveis) - index shifted
            await seuInvestimentosService.saveFase5(user.id, investmentsData.imoveis, true);
        }

        if (currentPhaseIndex < PHASES.length - 1) {
          setCurrentPhaseIndex(prev => prev + 1);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    } catch (error) {
        console.error("Error in handleNext:", error);
    }
  };

  const handleBack = () => {
    if (currentPhaseIndex > 0) {
      setCurrentPhaseIndex(prev => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goToPhase = (index) => {
    setCurrentPhaseIndex(index);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinalize = () => {
    navigate('/dashboard');
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-slate-400">
        <Loader2 className="w-12 h-12 animate-spin text-cyan-500 mb-4" />
        <p>Carregando seus investimentos...</p>
      </div>
    );
  }

  const currentPhase = PHASES[currentPhaseIndex] || PHASES[0];

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 font-sans text-slate-200">
      
      {/* Header */}
      <SeuInvestimentosHeader 
        currentPhase={currentPhase} 
        phases={PHASES} 
      />

      <div className="flex flex-1 pt-24">
        {/* Sidebar Stepper */}
        <SeuInvestimentosStepper 
          phases={PHASES} 
          currentPhaseIndex={currentPhaseIndex} 
          onPhaseSelect={goToPhase}
        />

        {/* Main Content Area */}
        <div className="flex-1 bg-slate-950 min-h-screen">
          <div className="max-w-4xl mx-auto px-6 md:px-8 py-8 pb-32">
            
            {/* Page Header */}
            <div className="flex items-start gap-5 mb-10 animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="p-4 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl border border-slate-700/50 shadow-xl shrink-0">
                    <currentPhase.icon className="w-8 h-8 text-cyan-400" />
                </div>
                <div className="pt-1">
                    <h2 className="text-3xl font-bold text-white tracking-tight mb-2">
                        {currentPhase.title}
                    </h2>
                    <p className="text-slate-400 text-lg leading-relaxed max-w-2xl">
                        {currentPhase.description}
                    </p>
                </div>
            </div>

            {/* Render Phase Component */}
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150">
                {currentPhaseIndex === 0 && (
                    <SeuInvestimentosFase1 
                        formData={investmentsData}
                        updateFormData={updateFormData}
                        onNext={handleNext}
                    />
                )}
                {currentPhaseIndex === 1 && (
                    <SeuInvestimentosFase2 
                        onNext={handleNext}
                        onBack={handleBack}
                    />
                )}
                {currentPhaseIndex === 2 && (
                    <SeuInvestimentosFase3 
                        instituicoes={investmentsData.instituicoes}
                        onNext={handleNext}
                        onBack={handleBack}
                    />
                )}
                {currentPhaseIndex === 3 && (
                    <SeuInvestimentosFase4 
                        formData={investmentsData}
                        addListItem={addListItem}
                        removeListItem={removeListItem}
                        updateListItem={updateListItem}
                        onNext={handleNext}
                        onBack={handleBack}
                    />
                )}
                {currentPhaseIndex === 4 && (
                    <ReconciliadorReceitasNegociosPhase 
                        negocios={investmentsData.negocios}
                        renda={investmentsData.renda}
                        outrasRendas={investmentsData.outrasRendas}
                        onNext={handleNext}
                        onBack={handleBack}
                    />
                )}
                {currentPhaseIndex === 5 && (
                    <SeuInvestimentosFase5 
                        formData={investmentsData}
                        addListItem={addListItem}
                        removeListItem={removeListItem}
                        updateListItem={updateListItem}
                        onNext={handleNext}
                        onBack={handleBack}
                    />
                )}
                {currentPhaseIndex === 6 && (
                    <SeuInvestimentosFase6 
                        instituicoes={investmentsData.instituicoes}
                        negocios={investmentsData.negocios}
                        imoveis={investmentsData.imoveis}
                        perfil={investmentsData.perfil}
                        carteiras={investmentsData.carteiras}
                        onBack={handleBack}
                        onFinalize={handleFinalize}
                    />
                )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
