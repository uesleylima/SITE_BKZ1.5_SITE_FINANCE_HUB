import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';

const STORAGE_KEY = 'bkz_mapa_filters_v3';

const DEFAULT_FILTERS = {
  search: '',
  riskProfile: '', // Loaded from DB or set by user
  objectives: [],  // Legacy objectives
  houses: [],
  assetClasses: [],
  thesisCategories: [],
  sectors: [],
  horizons: [],
  types: [],
  riskRange: [0, 100],
  returnRange: [0, 100],
  liquidityRange: [0, 100],
  scoreRange: [0, 10],
  onlyCompatible: false,
  onlyFeatured: false,
  onlyCatalyst: false,
  // New Filters
  dreamMap: [], // Array of selected dreams
  riskReturn: [] // Array of selected risk/return combinations (e.g. "Baixo-Alto")
};

export const useMapaFilters = (user) => {
  const { toast } = useToast();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from LocalStorage & DB on mount
  useEffect(() => {
    const init = async () => {
      let initialFilters = { ...DEFAULT_FILTERS };

      // 1. Try LocalStorage
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          initialFilters = { ...initialFilters, ...parsed };
        } catch (e) {
          console.error("Failed to parse stored filters", e);
        }
      }

      // 2. Sync with User Profile from DB (Priority for Risk/Objective)
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();
        
        if (profile) {
          initialFilters.riskProfile = profile.risk_profile || initialFilters.riskProfile || 'Moderado';
          if (profile.objective && !initialFilters.objectives.includes(profile.objective)) {
             initialFilters.objectives = [profile.objective]; 
          }
        }
      }

      setFilters(initialFilters);
      setIsLoaded(true);
    };

    init();
  }, [user]);

  // Save to LocalStorage whenever filters change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filters));
    }
  }, [filters, isLoaded]);

  // Save Profile Changes to DB
  const saveProfileToDB = useCallback(async (newProfile, newObjective) => {
    if (!user) return;
    
    const primaryObj = Array.isArray(newObjective) ? newObjective[0] : newObjective;
    
    const { error } = await supabase
      .from('profiles')
      .upsert({
        user_id: user.id,
        risk_profile: newProfile,
        objective: primaryObj,
        updated_at: new Date()
      });

    if (error) {
      console.error("Error saving profile:", error);
    } else {
      toast({ title: "Perfil Atualizado", description: "Suas preferências foram salvas." });
    }
  }, [user, toast]);

  // Update specific filter
  const updateFilter = (key, value) => {
    setFilters(prev => {
      const newFilters = { ...prev, [key]: value };
      
      if (key === 'riskProfile') {
         saveProfileToDB(value, prev.objectives);
      }
      
      return newFilters;
    });
  };

  // Toggle array items
  const toggleFilterArray = (key, value) => {
    setFilters(prev => {
      const currentArr = prev[key] || [];
      const newArr = currentArr.includes(value)
        ? currentArr.filter(item => item !== value)
        : [...currentArr, value];
      
      const newFilters = { ...prev, [key]: newArr };
      return newFilters;
    });
  };

  const resetFilters = () => {
    setFilters(prev => ({
      ...DEFAULT_FILTERS,
      riskProfile: prev.riskProfile, // Keep profile
      objectives: prev.objectives
    }));
  };

  return {
    filters,
    updateFilter,
    toggleFilterArray,
    resetFilters,
    isLoaded
  };
};