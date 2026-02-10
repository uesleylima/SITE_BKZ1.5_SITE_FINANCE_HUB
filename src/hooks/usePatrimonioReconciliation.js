
import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';

export function usePatrimonioReconciliation() {
  const { user } = useAuth();
  const [data, setData] = useState({
    estimadoPatrimonio: 0,
    patrimonioTotal: 0,
    entendendoVoceId: null
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const isFetching = useRef(false);
  const retryCount = useRef(0);
  const MAX_RETRIES = 3;

  useEffect(() => {
    let mounted = true;

    async function calculateReconciliation() {
      if (!user) return;
      
      // Prevent concurrent fetches
      if (isFetching.current) return;
      
      try {
        isFetching.current = true;
        setLoading(true);
        setError(null);

        // A) Fetch Estimado from entendendo_voce
        // Changed from fetching 'vida_financeira' to 'patrimonio_estimado_total' directly
        const { data: entendendoVoceData, error: evError } = await supabase
          .from('entendendo_voce')
          .select('patrimonio_estimado_total, id')
          .eq('user_id', user.id)
          .maybeSingle();

        if (evError && evError.code !== 'PGRST116') throw evError;

        // B) Fetch Mapeado from investimentos_r1_fases
        const { data: investimentosData, error: siError } = await supabase
          .from('investimentos_r1_fases')
          .select('fase_6_resumo')
          .eq('user_id', user.id)
          .maybeSingle();

        if (siError && siError.code !== 'PGRST116') throw siError;

        // Extract Values
        // Estimado: patrimonio_estimado_total
        const estimado = Number(entendendoVoceData?.patrimonio_estimado_total) || 0;

        // Mapeado: fase_6_resumo.patrimonioTotal
        const mapeado = Number(investimentosData?.fase_6_resumo?.patrimonioTotal) || 0;

        if (mounted) {
          setData({
            estimadoPatrimonio: estimado,
            patrimonioTotal: mapeado,
            entendendoVoceId: entendendoVoceData?.id
          });
          retryCount.current = 0; // Reset retries on success
        }

      } catch (err) {
        console.error('Error calculating patrimony reconciliation:', err);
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
  }, [user]);

  return { 
    estimadoPatrimonio: data.estimadoPatrimonio,
    patrimonioTotal: data.patrimonioTotal,
    entendendoVoceId: data.entendendoVoceId,
    loading, 
    error 
  };
}
