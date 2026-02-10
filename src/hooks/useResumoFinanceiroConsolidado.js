import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';

export function useResumoFinanceiroConsolidado() {
  const { user } = useAuth();
  const [data, setData] = useState({
    cards: [
      { id: 'patrimonio', label: 'Patrimônio Total', valor: 0, icon: 'DollarSign', color: 'text-blue-600', bgColor: 'bg-blue-50', borderColor: 'border-blue-100' },
      { id: 'investimentos', label: 'Investimentos', valor: 0, icon: 'TrendingUp', color: 'text-emerald-600', bgColor: 'bg-emerald-50', borderColor: 'border-emerald-100' },
      { id: 'liquidez', label: 'Liquidez', valor: 0, icon: 'Wallet', color: 'text-amber-600', bgColor: 'bg-amber-50', borderColor: 'border-amber-100' },
      { id: 'imoveis', label: 'Imóveis', valor: 0, icon: 'Home', color: 'text-orange-600', bgColor: 'bg-orange-50', borderColor: 'border-orange-100' },
      { id: 'negocios', label: 'Negócios', valor: 0, icon: 'Briefcase', color: 'text-purple-600', bgColor: 'bg-purple-50', borderColor: 'border-purple-100' },
      { id: 'renda', label: 'Renda Total Estimada', valor: 0, icon: 'BarChart3', color: 'text-cyan-600', bgColor: 'bg-cyan-50', borderColor: 'border-cyan-100' },
    ],
    hasData: false
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    if (!user) return;

    console.log('[useResumoFinanceiroConsolidado] Fetching data for user:', user.id);

    try {
      setLoading(true);
      
      // 1. Fetch Diagnostico R1
      const { data: diagData, error: diagError } = await supabase
        .from('diagnostico_r1')
        .select('carteiras_relatorios, imoveis, negocios_participacoes')
        .eq('user_id', user.id)
        .maybeSingle();

      if (diagError && diagError.code !== 'PGRST116') throw diagError;

      // 2. Fetch Geração de Caixa Mensal
      const { data: caixaData, error: caixaError } = await supabase
        .from('geracao_caixa_mensal')
        .select('total_receitas, valor_geracao') 
        .eq('user_id', user.id)
        .order('criada_em', { ascending: false }) 
        .limit(1)
        .maybeSingle();

      if (caixaError && caixaError.code !== 'PGRST116') throw caixaError;

      // --- CALCULATIONS ---

      // A. Investimentos & Liquidez
      let totalInvestimentos = 0;
      let totalLiquidez = 0;
      
      if (diagData?.carteiras_relatorios) {
         const relatorios = diagData.carteiras_relatorios;
         const classes = relatorios?.consolidacao?.discriminacao_por_classe || 
                         relatorios?.discriminacao_por_classe || 
                         [];

         if (Array.isArray(classes)) {
            classes.forEach(item => {
               const valor = Number(item.valor_atual || item.valor || 0);
               totalInvestimentos += valor;

               const nome = (item.classe || item.nome || '').toLowerCase();
               if (nome.includes('liquidez') || nome.includes('caixa') || nome.includes('pos-fixado') || nome.includes('pós-fixado')) {
                  totalLiquidez += valor;
               }
            });
         }
      }

      // B. Imóveis
      let totalImoveis = 0;
      if (diagData?.imoveis && Array.isArray(diagData.imoveis)) {
         totalImoveis = diagData.imoveis.reduce((acc, item) => acc + Number(item.valor_estimado || item.valor || 0), 0);
      }

      // C. Negócios
      let totalNegocios = 0;
      const negociosRaw = diagData?.negocios_participacoes;
      
      console.log('[useResumoFinanceiroConsolidado] Raw Negocios Data:', negociosRaw);

      let negociosArray = [];
      if (Array.isArray(negociosRaw)) {
          negociosArray = negociosRaw;
      } else if (negociosRaw && typeof negociosRaw === 'object') {
          // Handle case where it might be wrapped like { negocios: [...] }
          if (Array.isArray(negociosRaw.negocios)) {
              negociosArray = negociosRaw.negocios;
          } else if (Array.isArray(negociosRaw.participacoes)) {
              negociosArray = negociosRaw.participacoes;
          } else {
             // Fallback: treat object values as potential entries if not array
             negociosArray = Object.values(negociosRaw).filter(item => typeof item === 'object' && item !== null);
          }
      }

      totalNegocios = negociosArray.reduce((acc, item) => {
          // Prioritize valor_atual, then valor_estimado
          const valor = Number(item.valor_atual) || Number(item.valor_estimado) || 0;
          return acc + valor;
      }, 0);

      console.log('[useResumoFinanceiroConsolidado] Calculated Total Negocios:', totalNegocios);

      // D. Renda Total
      const rendaTotal = Number(caixaData?.total_receitas || 0);

      // E. Patrimônio Total
      // Assuming Investimentos includes everything, so we sum broad categories
      const patrimonioTotal = totalInvestimentos + totalImoveis + totalNegocios;

      const hasData = patrimonioTotal > 0 || rendaTotal > 0;

      const newCards = [
          { id: 'patrimonio', label: 'Patrimônio Total', valor: patrimonioTotal, icon: 'DollarSign', color: 'text-blue-600', bgColor: 'bg-blue-50', borderColor: 'border-blue-100' },
          { id: 'investimentos', label: 'Investimentos', valor: totalInvestimentos, icon: 'TrendingUp', color: 'text-emerald-600', bgColor: 'bg-emerald-50', borderColor: 'border-emerald-100' },
          { id: 'liquidez', label: 'Liquidez', valor: totalLiquidez, icon: 'Wallet', color: 'text-amber-600', bgColor: 'bg-amber-50', borderColor: 'border-amber-100' },
          { id: 'imoveis', label: 'Imóveis', valor: totalImoveis, icon: 'Home', color: 'text-orange-600', bgColor: 'bg-orange-50', borderColor: 'border-orange-100' },
          { id: 'negocios', label: 'Negócios', valor: totalNegocios, icon: 'Briefcase', color: 'text-purple-600', bgColor: 'bg-purple-50', borderColor: 'border-purple-100' },
          { id: 'renda', label: 'Renda Total Estimada', valor: rendaTotal, icon: 'BarChart3', color: 'text-cyan-600', bgColor: 'bg-cyan-50', borderColor: 'border-cyan-100' },
      ];

      setData({
        cards: newCards,
        hasData
      });

    } catch (err) {
      console.error('[useResumoFinanceiroConsolidado] Error:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Initial Fetch
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Realtime Subscriptions
  useEffect(() => {
    if (!user) return;

    console.log('[useResumoFinanceiroConsolidado] Setting up realtime subscription for user:', user.id);

    const channel = supabase
      .channel('resumo-consolidado-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'diagnostico_r1', filter: `user_id=eq.${user.id}` },
        (payload) => {
           console.log('[useResumoFinanceiroConsolidado] Realtime update on diagnostico_r1:', payload);
           fetchData();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'geracao_caixa_mensal', filter: `user_id=eq.${user.id}` },
        (payload) => {
           console.log('[useResumoFinanceiroConsolidado] Realtime update on geracao_caixa_mensal:', payload);
           fetchData();
        }
      )
      .subscribe((status) => {
        console.log('[useResumoFinanceiroConsolidado] Subscription status:', status);
      });

    return () => {
      console.log('[useResumoFinanceiroConsolidado] Cleaning up subscription');
      supabase.removeChannel(channel);
    };
  }, [user, fetchData]);

  return { data, loading, error, refetch: fetchData };
}