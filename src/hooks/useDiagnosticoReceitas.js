
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { understandingYouService } from '@/services/understandingYouService';

export const useDiagnosticoReceitas = () => {
  const { user } = useAuth();
  const [data, setData] = useState({
    receitas: {},
    totals: { 
      total_principal: 0, 
      total_outras_fontes: 0, 
      total_familiar: 0,
      total_geral: 0 
    },
    loading: true,
    synced: false,
    error: null,
    dataFonte: null
  });

  const fetchData = useCallback(async () => {
    if (!user) {
      console.log('[useDiagnosticoReceitas] No user found');
      setData(prev => ({ ...prev, loading: false }));
      return;
    }

    try {
      console.log('[useDiagnosticoReceitas] Fetching data for user:', user.id);
      const profile = await understandingYouService.loadUnderstandingYou(user.id);

      if (!profile) {
        console.log('[useDiagnosticoReceitas] No profile found');
        setData(prev => ({ ...prev, loading: false, synced: false }));
        return;
      }

      console.log('[useDiagnosticoReceitas] Profile data:', profile);

      // Validate completion (fase_atual >= 4 as per task)
      // Including confirmed status as valid completion
      const isComplete = (profile.fase_atual >= 4) || (profile.status_final === 'confirmado');
      
      if (!isComplete) {
        console.log('[useDiagnosticoReceitas] Diagnosis incomplete. Fase:', profile.fase_atual);
        setData(prev => ({ ...prev, loading: false, synced: false }));
        return;
      }

      // Normalize data fields
      // Ensure numeric values
      const rendaLiquida = Number(profile.renda_mensal_liquida) || 0;
      
      // Annual values converted to monthly average
      const bonusMensal = (Number(profile.valor_bonus_anual) || 0) / 12;
      const plrMensal = (Number(profile.valor_plr_anual) || 0) / 12;
      
      const aluguelMensal = Number(profile.valor_aluguel_mensal) || 0;
      
      // Note: investments_monthly is derived or defaulted to 0 if column doesn't exist
      // Using 0 as default based on schema analysis
      const investimentosMensal = 0; 

      const rendaConjuge = Number(profile.renda_mensal_principal_conjuge) || 0;
      const outrasRendasConjuge = Number(profile.outras_rendas_conjuge_mensal) || 0;

      const receitas = {
        renda_mensal_liquida: rendaLiquida,
        bonus_mensal: bonusMensal,
        plr_mensal: plrMensal,
        aluguel_mensal: aluguelMensal,
        investimentos_mensal: investimentosMensal,
        renda_conjuge: rendaConjuge,
        outras_rendas_conjuge: outrasRendasConjuge
      };

      // Pre-calculate totals
      // Total Principal: Only the main net monthly income
      const calcTotalPrincipal = rendaLiquida;
      
      // Total Outras Fontes: Variable income sources (Bonus, PLR) + Passive income (Rent, Investments)
      const calcTotalOutras = bonusMensal + plrMensal + aluguelMensal + investimentosMensal;
      
      // Total Familiar: Spouse income
      const calcTotalFamiliar = rendaConjuge + outrasRendasConjuge;
      
      const calcTotalGeral = calcTotalPrincipal + calcTotalOutras + calcTotalFamiliar;

      console.log('[useDiagnosticoReceitas] Calculations:', {
        principal: calcTotalPrincipal,
        outras: calcTotalOutras,
        familiar: calcTotalFamiliar,
        total: calcTotalGeral
      });

      setData({
        receitas,
        totals: {
          total_principal: calcTotalPrincipal,
          total_outras_fontes: calcTotalOutras,
          total_familiar: calcTotalFamiliar,
          total_geral: calcTotalGeral
        },
        loading: false,
        synced: true,
        error: null,
        dataFonte: profile.updated_at || new Date().toISOString()
      });

    } catch (err) {
      console.error('[useDiagnosticoReceitas] Error:', err);
      setData(prev => ({ ...prev, loading: false, error: err, synced: false }));
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    ...data,
    refetch: fetchData
  };
};
