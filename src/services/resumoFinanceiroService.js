import { supabase } from '@/lib/customSupabaseClient';

/**
 * Loads and calculates financial summary data for a given user
 * from the R1 Journey tables (investimentos and entendendo_voce).
 * 
 * @param {string} userId 
 * @returns {Promise<Object|null>} Calculated financial metrics or null if error/no user
 */
export const loadResumoFinanceiroData = async (userId) => {
  if (!userId) {
    console.warn('loadResumoFinanceiroData: No userId provided');
    return null;
  }

  try {
    // Verify Supabase client is ready
    if (!supabase) {
      throw new Error('Supabase client is not initialized');
    }

    // Check authentication state before making requests
    const { data: { session }, error: authError } = await supabase.auth.getSession();
    if (authError || !session) {
      console.warn('loadResumoFinanceiroData: User not authenticated');
      return null;
    }

    // Helper function to safely execute Supabase queries
    // This avoids chaining .catch() directly on the query builder which can cause issues
    const safeFetch = async (queryBuilder) => {
      try {
        const { data, error } = await queryBuilder;
        if (error) {
          console.error('Supabase query error:', error);
          return { data: null, error };
        }
        return { data, error: null };
      } catch (err) {
        console.error('Unexpected error in safeFetch:', err);
        return { data: null, error: err };
      }
    };

    // Fetch data in parallel using the safe helper
    const [investimentosResponse, entendendoResponse] = await Promise.all([
      safeFetch(
        supabase
          .from('jornada_r1_investimentos')
          .select('data, updated_at')
          .eq('user_id', userId)
          .maybeSingle()
      ),
      safeFetch(
        supabase
          .from('jornada_r1_entendendo_voce')
          .select('data, updated_at')
          .eq('user_id', userId)
          .maybeSingle()
      )
    ]);

    // Extract JSON data or default to empty objects
    const invData = investimentosResponse.data?.data || {};
    const entData = entendendoResponse.data?.data || {};

    // 1. Calculate Investments (Instituicoes)
    const instituicoes = Array.isArray(invData.instituicoes) ? invData.instituicoes : [];
    
    // totalInvestido = sum of valor_total
    const totalInvestido = instituicoes.reduce((acc, item) => {
      const val = parseFloat(item.valor_total) || 0;
      return acc + val;
    }, 0);

    // totalLiquidez = sum of saldo_conta
    const totalLiquidez = instituicoes.reduce((acc, item) => {
      const val = parseFloat(item.saldo_conta) || 0;
      return acc + val;
    }, 0);

    // 2. Calculate Real Estate (Imoveis)
    const imoveis = Array.isArray(invData.imoveis) ? invData.imoveis : [];
    const totalRealEstate = imoveis.reduce((acc, item) => {
      const val = parseFloat(item.valor_estimado) || 0;
      return acc + val;
    }, 0);

    // Calculate Rental Income from properties
    const rendaAluguelImoveis = imoveis.reduce((acc, item) => {
      const val = parseFloat(item.renda_aluguel || item.aluguel_mensal) || 0;
      return acc + val;
    }, 0);

    // 3. Calculate Business (Negocios)
    const negocios = Array.isArray(invData.negocios) ? invData.negocios : [];
    const totalEquity = negocios.reduce((acc, item) => {
      // Priority: valor_atual -> valor_investido -> 0
      const val = parseFloat(item.valor_atual || item.valor_investido) || 0;
      return acc + val;
    }, 0);
    
    const dividendosNegocios = negocios.reduce((acc, item) => {
        const val = parseFloat(item.dividendos_mensais || item.pro_labore) || 0;
        return acc + val;
    }, 0);

    // 4. Calculate Patrimônio Total
    const patrimonioTotal = totalInvestido + totalRealEstate + totalEquity;

    // 5. Calculate Renda Total Estimada
    // Fields from Entendendo Voce: salarioMensal, proLabore, bonus (annualized/12?), lucrosDividendos
    const salario = parseFloat(entData.salarioMensal || entData.salario_mensal || entData.renda_mensal) || 0;
    const proLabore = parseFloat(entData.proLabore || entData.pro_labore) || 0;
    const lucros = parseFloat(entData.lucrosDividendos || entData.lucros_dividendos || entData.distribuicao_lucros) || 0;
    const bonusAnual = parseFloat(entData.bonus || entData.bonus_anual) || 0;
    const outrasRendas = parseFloat(entData.outrasRendas || entData.outras_rendas) || 0;

    // Monthly average of bonus
    const bonusMensal = bonusAnual > 0 ? bonusAnual / 12 : 0;

    // Total Income
    const rendaTotalEstimada = salario + proLabore + lucros + bonusMensal + outrasRendas + rendaAluguelImoveis + dividendosNegocios;

    // Determine latest update timestamp
    const dateInv = new Date(investimentosResponse.data?.updated_at || 0);
    const dateEnt = new Date(entendendoResponse.data?.updated_at || 0);
    const lastUpdate = dateInv > dateEnt ? dateInv : dateEnt;

    return {
      patrimonioTotal,
      totalInvestido,
      totalLiquidez,
      totalRealEstate,
      totalEquity,
      rendaTotalEstimada,
      dataAtualizacao: lastUpdate.getTime() > 0 ? lastUpdate.toISOString() : null,
      hasData: (patrimonioTotal > 0 || rendaTotalEstimada > 0)
    };

  } catch (error) {
    console.error('Error in loadResumoFinanceiroData:', error);
    // Return null to indicate failure, allowing UI to handle it gracefully
    return null;
  }
};