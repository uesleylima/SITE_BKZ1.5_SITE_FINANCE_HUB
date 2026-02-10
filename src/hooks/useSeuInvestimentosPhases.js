
import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { seuInvestimentosService } from '@/services/seuInvestimentosService';
import { useToast } from '@/components/ui/use-toast';
import { useNavigate } from 'react-router-dom';
import { User, Building2, Wallet, Briefcase, Home, CheckCircle2, TrendingUp } from 'lucide-react';

const DEFAULT_FORM_DATA = {
  perfil: {
    relacionamento: '', 
    maior_dificuldade: [], 
    maior_dificuldade_outro: '',
    nivel_experiencia: '',
    objetivos: [],
    objetivos_outro: ''
  },
  instituicoes: [], // Array of objects
  carteiras: {
    por_instituicao: {} // Keyed by institution ID
  },
  negocios: [], 
  imoveis: [],
  receitasFuturas: []
};

// Updated Phases to include Reconciliador
export const PHASES = [
  { id: 1, title: 'Perfil do Investidor', icon: User, description: 'Entenda seu momento e tolerância a riscos.' },
  { id: 2, title: 'Instituições Financeiras', icon: Building2, description: 'Onde você mantém seu patrimônio.' },
  { id: 3, title: 'Carteiras e Relatórios', icon: Wallet, description: 'Composição detalhada dos seus ativos.' },
  { id: 4, title: 'Negócios', icon: Briefcase, description: 'Participações societárias e empresas.' },
  { id: 4.5, title: 'Consolidação de Receitas', icon: TrendingUp, description: 'Projeção de rendas futuras e totais.' },
  { id: 5, title: 'Imóveis', icon: Home, description: 'Patrimônio imobiliário e rendimentos.' },
  { id: 6, title: 'Finalização', icon: CheckCircle2, description: 'Revisão e confirmação dos dados.' }
];

export function useSeuInvestimentosPhases() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const isMounted = useRef(true);
  
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Task 4: Cleanup
  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  // Task 2: Memoize load function
  const loadData = useCallback(async () => {
    if (!user?.id) return;
    
    if (isMounted.current) setIsLoading(true);
    try {
      const data = await seuInvestimentosService.loadAllPhases(user.id);
      if (data && isMounted.current) {
        setFormData(prev => ({
          ...prev,
          ...data
        }));
        
        if (data.fase_atual && data.fase_atual <= PHASES.length) {
           setCurrentPhaseIndex(Math.max(0, data.fase_atual - 1));
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
      if (isMounted.current) {
        toast({
            title: "Erro ao carregar dados",
            description: "Não foi possível carregar seus dados salvos.",
            variant: "destructive"
        });
      }
    } finally {
      if (isMounted.current) setIsLoading(false);
    }
  }, [user?.id, toast]);

  // Load data on mount and when user changes
  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateFormData = (section, field, value) => {
    setFormData(prev => {
      if (field === null || field === undefined) {
          return {
              ...prev,
              [section]: value
          };
      }
      
      if (typeof field === 'string') {
        return {
          ...prev,
          [section]: {
            ...prev[section],
            [field]: value
          }
        };
      }
      return { ...prev };
    });
  };

  const addListItem = (listName, item) => {
    setFormData(prev => ({
      ...prev,
      [listName]: [...(prev[listName] || []), { ...item, id: crypto.randomUUID() }]
    }));
  };

  const removeListItem = (listName, itemId) => {
    setFormData(prev => ({
      ...prev,
      [listName]: prev[listName].filter(item => item.id !== itemId)
    }));
  };

  const updateListItem = (listName, itemId, field, value) => {
    setFormData(prev => ({
      ...prev,
      [listName]: prev[listName].map(item => 
        item.id === itemId ? { ...item, [field]: value } : item
      )
    }));
  };

  const saveRascunho = async (silent = false) => {
     return true;
  };

  const goToPhase = async (index) => {
    setCurrentPhaseIndex(index);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return {
    currentPhaseIndex,
    currentPhase: PHASES[currentPhaseIndex],
    phases: PHASES,
    formData,
    isLoading,
    isSaving,
    updateFormData,
    addListItem,
    removeListItem,
    updateListItem,
    goToPhase
  };
}
