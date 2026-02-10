
/**
 * @deprecated This hook is deprecated and will be removed in future versions.
 * Please use 'useResumoFinanceiroConsolidado' instead for new implementations.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';

export function useResumoFinanceiro() {
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const isMounted = useRef(true);
  
  // State for monthly contribution with default value
  const [aporteMensal, setAporteMensal] = useState(25600);

  // Task 4: Cleanup pattern
  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  // Task 2: Memoize fetching function
  const fetchData = useCallback(async () => {
    // Don't fetch if auth is still loading
    if (authLoading) return;
    
    // Check primitive user id instead of object
    if (!user?.id) {
      if (isMounted.current) setLoading(false);
      return;
    }

    if (isMounted.current) {
        setLoading(true);
        setError(null);
    }

    try {
      // Verify Supabase client
      if (!supabase) throw new Error("Supabase client not initialized");

      // 1. Fetch Controle Principal
      const { data: controle, error: controleError } = await supabase
        .from('controle_principal')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (controleError && controleError.code !== 'PGRST116') throw controleError;

      // 2. Fetch Financas Pessoais
      const { data: financas, error: financasError } = await supabase
        .from('financas_pessoais')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (financasError) throw financasError;

      // 3. Fetch Metas Financeiras
      const { data: metas, error: metasError } = await supabase
        .from('metas_financeiras')
        .select('*')
        .eq('user_id', user.id);

      if (metasError) throw metasError;

      // 4. Fetch Participações Societárias
      let participacoes = [];
      const { data: carteira } = await supabase
          .from('carteiras_investimento')
          .select('id')
          .eq('user_id', user.id)
          .order('criada_em', { ascending: false })
          .limit(1)
          .maybeSingle();

      if (carteira) {
          const { data: parts, error: partError } = await supabase
              .from('participacoes_negocio')
              .select('valor_atual')
              .eq('carteira_id', carteira.id);
          
          if (!partError && parts) {
              participacoes = parts;
          }
      }

      // 5. Fetch Family Structure
      const { data: family, error: familyError } = await supabase
        .from('estrutura_familiar')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (familyError) throw familyError;

      // Process Data
      const processedData = processFinancialData({
        controle: controle || {},
        financas: financas || {},
        metas: metas || [],
        family: family || {},
        participacoes: participacoes || [],
        aporteMensalState: aporteMensal // Pass current state
      });

      if (isMounted.current) {
        setData(processedData);
      }

    } catch (err) {
      console.error('Error fetching Resumo Financeiro:', err);
      if (isMounted.current) setError(err);
    } finally {
      if (isMounted.current) setLoading(false);
    }
  }, [user?.id, authLoading, aporteMensal]); // Use user.id primitive

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, setAporteMensal, refetch: fetchData };
}

// --- Centralized Calculation Functions ---

export function calcularValorFuturo(pv, i, n, pmt) {
  // FV = PV * (1 + i)^n + PMT * [((1 + i)^n - 1) / i]
  // i must be decimal (e.g., 0.01 for 1%)
  // pmt is monthly contribution
  // n is number of months
  if (i === 0) return Math.round(pv + (pmt * n));
  
  const compoundInterest = Math.pow(1 + i, n);
  const fv = (pv * compoundInterest) + (pmt * ((compoundInterest - 1) / i));
  return Math.round(fv);
}

export function calcularGanhoTotal(valorFinal, valorInicial, aporteMensal, meses) {
  const totalInvestido = valorInicial + (aporteMensal * meses);
  return Math.round(valorFinal - totalInvestido);
}

export function calcularCrescimento(valorFinal, valorInicial, aporteMensal, meses) {
  const totalInvestido = valorInicial + (aporteMensal * meses);
  if (totalInvestido <= 0) return 0;
  return ((valorFinal - totalInvestido) / totalInvestido) * 100;
}

function processFinancialData({ controle, financas, metas, family, participacoes, aporteMensalState }) {
  
  const patrimonioTotal = Number(controle.patrimonio_total || 0);
  
  // Use Hardcoded PV default per requirements if DB is empty/low, otherwise use DB
  let patrimonioInvestido = Number(controle.patrimonio_investido || 0);
  if (patrimonioInvestido === 0) patrimonioInvestido = 5300000;
  
  const patrimonioImobilizado = Number(controle.ativos_fisicos || 0);

  let participacaoSocietaria = participacoes.reduce((acc, item) => acc + (Number(item.valor_atual) || 0), 0);

  // Use the state for monthly contribution
  const monthlyContribution = aporteMensalState;

  const currentMonthlyRate = Number(controle.rentabilidade || 0.8) / 100;

  return {
    metrics: {
      patrimonioTotal,
      patrimonioInvestido,
      patrimonioImobilizado,
      participacaoSocietaria,
      monthlyContribution,
      currentMonthlyRate: currentMonthlyRate * 100,
    },
    raw: {
      controle,
      financas,
      metas,
      family
    },
    financas, 
    goalsAnalysis: metas.map(m => ({
        ...m,
        targetValue: Number(m.valor_meta),
        monthsToDeadline: m.prazo_meses || 60
    }))
  };
}
