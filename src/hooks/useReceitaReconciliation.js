
import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';

export function useReceitaReconciliation(currentInvestmentsData = null) {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const isFetching = useRef(false);
  const retryCount = useRef(0);
  const MAX_RETRIES = 3;

  // Safely stringify for dependency array
  const investmentsDataStr = currentInvestmentsData ? JSON.stringify(currentInvestmentsData) : '';

  useEffect(() => {
    let mounted = true;

    async function calculateReconciliation() {
      if (!user) {
        if (mounted) setLoading(false);
        return;
      }
      
      if (isFetching.current) return;
      
      try {
        isFetching.current = true;
        setLoading(true);
        setError(null);

        // 1. Fetch Renda Familiar Total from Entendendo Voce
        const { data: entendendoVoceData, error: evError } = await supabase
          .from('entendendo_voce')
          .select(`
            renda_mensal_liquida,
            renda_mensal_principal_conjuge,
            outras_rendas_conjuge_mensal,
            valor_bonus_anual,
            valor_plr_anual,
            valor_aluguel_mensal,
            id
          `)
          .eq('user_id', user.id)
          .maybeSingle();

        if (evError) throw evError;

        let rendaFamiliar = 0;
        if (entendendoVoceData) {
            rendaFamiliar += Number(entendendoVoceData.renda_mensal_liquida) || 0;
            rendaFamiliar += Number(entendendoVoceData.renda_mensal_principal_conjuge) || 0;
            rendaFamiliar += Number(entendendoVoceData.outras_rendas_conjuge_mensal) || 0;
            rendaFamiliar += Number(entendendoVoceData.valor_aluguel_mensal) || 0;
            
            // Monthly average of annual bonuses
            rendaFamiliar += (Number(entendendoVoceData.valor_bonus_anual) || 0) / 12;
            rendaFamiliar += (Number(entendendoVoceData.valor_plr_anual) || 0) / 12;
        }

        // 2. Calculate Receita Mensal Recorrente (Mapeada)
        let totalReceitaMapeada = 0;
        
        const processData = (sourceData) => {
             if (!sourceData) return 0;
             const negocios = Array.isArray(sourceData.negocios) ? sourceData.negocios : [];
             const imoveis = Array.isArray(sourceData.imoveis) ? sourceData.imoveis : [];

             const receitaNegocios = negocios.reduce((acc, item) => {
                 const proLabore = Number(item.pro_labore) || 0;
                 const dividendosMensal = (Number(item.lucros_dividendos) || 0) / 12;
                 return acc + proLabore + dividendosMensal;
             }, 0);

             const receitaImoveis = imoveis.reduce((acc, item) => {
                 return acc + (Number(item.renda_aluguel) || 0);
             }, 0);

             return receitaNegocios + receitaImoveis;
        };

        const investmentsData = currentInvestmentsData ? (typeof currentInvestmentsData === 'string' ? JSON.parse(currentInvestmentsData) : currentInvestmentsData) : null;

        if (investmentsData) {
             totalReceitaMapeada = processData(investmentsData);
             const salarioBase = Number(entendendoVoceData?.renda_mensal_liquida) || 0;
             totalReceitaMapeada += salarioBase;
        } else {
            const { data: investimentosData, error: siError } = await supabase
              .from('investimentos_r1_fases')
              .select('fase_4_negocios, fase_5_imoveis')
              .eq('user_id', user.id)
              .maybeSingle();
            
            if (siError && siError.code !== 'PGRST116') throw siError;
            
            if (investimentosData) {
                totalReceitaMapeada = processData({
                    negocios: investimentosData.fase_4_negocios,
                    imoveis: investimentosData.fase_5_imoveis
                });
                const salarioBase = Number(entendendoVoceData?.renda_mensal_liquida) || 0;
                totalReceitaMapeada += salarioBase;
            }
        }

        // Calculate derived metrics
        const diferenca = totalReceitaMapeada - rendaFamiliar;
        const percentual = rendaFamiliar > 0 ? (diferenca / rendaFamiliar) * 100 : 0;
        const alerta = Math.abs(percentual) > 10; // Alert if > 10% divergence

        if (mounted) {
          setData({
            estimada: rendaFamiliar,
            mapeada: totalReceitaMapeada,
            diferenca,
            percentual,
            alerta,
            entendendoVoceId: entendendoVoceData?.id
          });
          retryCount.current = 0;
        }

      } catch (err) {
        console.error('Error calculating income reconciliation:', err);
        if (mounted) {
          setError(err.message);
          
          if (retryCount.current < MAX_RETRIES) {
             retryCount.current++;
             const timeout = Math.pow(2, retryCount.current) * 1000;
             setTimeout(() => {
                if (mounted) {
                   isFetching.current = false;
                   calculateReconciliation();
                }
             }, timeout);
          }
        }
      } finally {
        if (mounted) {
          setLoading(false);
          isFetching.current = false;
        }
      }
    }

    calculateReconciliation();

    return () => {
      mounted = false;
    };
  }, [user, investmentsDataStr]);

  return { 
      data, // Now returns the full object expected by the component
      loading, 
      error 
  };
}
