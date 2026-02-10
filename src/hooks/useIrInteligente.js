import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { irInteligenteService } from '@/services/irInteligente';
import { useToast } from '@/components/ui/use-toast';

export function useIrInteligente() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // State
  const [taxYear, setTaxYear] = useState(new Date().getFullYear());
  const [profile, setProfile] = useState(null);
  const [dependents, setDependents] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [deductions, setDeductions] = useState([]);
  const [assets, setAssets] = useState([]);
  const [liabilities, setLiabilities] = useState([]);
  const [completude, setCompletude] = useState(0);

  const refreshData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      // 1. Get or Create Profile
      let prof = await irInteligenteService.getIrProfile(user.id, taxYear);
      
      if (!prof) {
        try {
          prof = await irInteligenteService.createIrProfile({
            user_id: user.id,
            tax_year: taxYear,
            status: 'in_progress',
            completude_percentage: 0
          });
        } catch (createError) {
          console.error("Error creating IR profile:", createError);
          prof = await irInteligenteService.getIrProfile(user.id, taxYear);
        }
      }
      
      setProfile(prof);
      setCompletude(prof?.completude_percentage || 0);

      // 2. Fetch Details
      const [deps, incs, deds, assts, liabs] = await Promise.all([
        irInteligenteService.getIrDependents(user.id, taxYear),
        irInteligenteService.getIrIncomes(user.id, taxYear),
        irInteligenteService.getIrDeductions(user.id, taxYear),
        irInteligenteService.getIrAssets(user.id, taxYear),
        irInteligenteService.getIrLiabilities(user.id, taxYear)
      ]);

      setDependents(deps || []);
      setIncomes(incs || []);
      setDeductions(deds || []);
      setAssets(assts || []);
      setLiabilities(liabs || []);

    } catch (err) {
      console.error("Error fetching IR data:", err);
      setError(err);
      setDependents([]);
      setIncomes([]);
      setDeductions([]);
      setAssets([]);
      setLiabilities([]);
    } finally {
      setLoading(false);
    }
  }, [user, taxYear]);

  // Initial load
  useEffect(() => {
    if (user) {
      refreshData();
    }
  }, [user, taxYear, refreshData]);

  // Recalculate completude
  const updateCompletude = useCallback(async () => {
    if (user && profile) {
      const score = await irInteligenteService.calculateCompletude(user.id, taxYear);
      setCompletude(score);
    }
  }, [user, profile, taxYear]);

  // Sync All Data
  const syncAllSources = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
        const [sfSynced, pfSynced] = await Promise.all([
            irInteligenteService.syncSaudeFamiliaToIr(user.id, taxYear),
            irInteligenteService.syncPortfolioToIr(user.id, taxYear)
        ]);

        if (sfSynced || pfSynced) {
            toast({
                title: "Sincronização Concluída",
                description: "Novos dados foram importados com sucesso.",
                className: "bg-green-600 text-white border-none"
            });
            await refreshData();
        } else {
             toast({
                title: "Tudo atualizado",
                description: "Não foram encontrados novos dados para importar.",
            });
            setLoading(false); // Ensure loading is off if refreshData wasn't called
        }
    } catch (e) {
        console.error("Sync error:", e);
        toast({
            title: "Erro na sincronização",
            description: "Tente novamente mais tarde.",
            variant: "destructive"
        });
        setLoading(false);
    }
  }, [user, taxYear, toast, refreshData]);

  return {
    taxYear,
    setTaxYear,
    profile,
    dependents,
    incomes,
    deductions,
    assets,
    liabilities,
    completude,
    loading,
    error,
    refreshData,
    updateCompletude,
    syncAllSources,
    
    // CRUD wrappers
    addIncome: async (data) => {
        if (!profile) return;
        await irInteligenteService.addIrIncome({...data, user_id: user.id, tax_year: taxYear, profile_id: profile.id});
        refreshData();
    },
    addDeduction: async (data) => {
        if (!profile) return;
        await irInteligenteService.addIrDeduction({...data, user_id: user.id, tax_year: taxYear, profile_id: profile.id});
        refreshData();
    },
    addAsset: async (data) => {
        if (!profile) return;
        await irInteligenteService.addIrAsset({...data, user_id: user.id, tax_year: taxYear, profile_id: profile.id});
        refreshData();
    },
     addLiability: async (data) => {
        if (!profile) return;
        await irInteligenteService.addIrLiability({...data, user_id: user.id, tax_year: taxYear, profile_id: profile.id});
        refreshData();
    },
     addDependent: async (data) => {
        if (!profile) return;
        await irInteligenteService.addIrDependent({...data, user_id: user.id, tax_year: taxYear, profile_id: profile.id});
        refreshData();
    }
  };
}