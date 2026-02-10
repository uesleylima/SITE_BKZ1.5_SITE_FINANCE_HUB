
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { supabase } from '@/lib/customSupabaseClient';

export const useIntegracaoJornadas = () => {
  const { user } = useAuth();
  const [jornadas, setJornadas] = useState({
    entendendo_voce: { completed: false, status: 'pendente', label: 'Entendendo Você' },
    entendendo_despesas: { completed: false, status: 'pendente', label: 'Despesas' },
    planejamento: { completed: false, status: 'pendente', label: 'Planejamento' },
    investimentos: { completed: false, status: 'pendente', label: 'Investimentos' }
  });
  const [progressoGeral, setProgressoGeral] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStatus = async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);
      console.log('[useIntegracaoJornadas] Fetching consolidated status for user:', user.id);

      // We only query 'entendendo_voce' now, as 'entendendo_despesas' is consolidated into it.
      // We use .maybeSingle() to avoid PGRST116/PGRST205 errors
      const results = await Promise.allSettled([
        supabase.from('entendendo_voce').select('*').eq('user_id', user.id).maybeSingle(),
        supabase.from('investimentos_r1_fases').select('fase_atual, progresso_percentual').eq('user_id', user.id).maybeSingle(),
        supabase.from('primeiros_passos').select('fase_atual').eq('user_id', user.id).maybeSingle()
      ]);

      const [resEntendendo, resInvestimentos, resPlanejamento] = results;

      // 1. Entendendo Voce Data (Consolidated Source)
      const entData = resEntendendo.status === 'fulfilled' ? resEntendendo.value.data : null;
      
      // Determine completion for Entendendo Voce
      const entCompleted = entData?.status_final === 'confirmado' || (entData?.fase_atual >= 4);
      
      // Determine completion for Despesas (Derived from Entendendo Voce)
      // We check if total expenses > 0 or if we have passed the expense phase (e.g. fase_atual >= 2)
      // Assuming expenses are part of the early phases.
      const hasExpenses = entData?.despesa_mensal_total > 0 || 
                          entData?.despesa_habitacao > 0;
      
      const despCompleted = hasExpenses || (entData?.fase_atual >= 2);

      // 2. Investimentos Data
      const invData = resInvestimentos.status === 'fulfilled' ? resInvestimentos.value.data : null;
      const invCompleted = (invData?.progresso_percentual || 0) >= 100;

      // 3. Planejamento Data
      const planData = resPlanejamento.status === 'fulfilled' ? resPlanejamento.value.data : null;
      const planCompleted = (planData?.fase_atual || 0) >= 5;

      const newJornadas = {
        entendendo_voce: { 
          completed: entCompleted, 
          status: entCompleted ? 'concluido' : (entData ? 'em_andamento' : 'pendente'),
          label: 'Entendendo Você' 
        },
        entendendo_despesas: { 
          completed: despCompleted, 
          status: despCompleted ? 'concluido' : (entData ? 'em_andamento' : 'pendente'), // Maps to same data source
          label: 'Despesas' 
        },
        planejamento: { 
          completed: planCompleted, 
          status: planCompleted ? 'concluido' : (planData ? 'em_andamento' : 'pendente'),
          label: 'Planejamento' 
        },
        investimentos: { 
          completed: invCompleted, 
          status: invCompleted ? 'concluido' : (invData ? 'em_andamento' : 'pendente'),
          label: 'Investimentos' 
        }
      };

      setJornadas(newJornadas);

      // Calculate global progress
      const total = Object.values(newJornadas).length;
      const completed = Object.values(newJornadas).filter(j => j.completed).length;
      setProgressoGeral(Math.round((completed / total) * 100));

    } catch (err) {
      console.error('[useIntegracaoJornadas] Error fetching jornadas:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, [user]);

  return { jornadas, progressoGeral, loading, error, refetch: fetchStatus };
};
