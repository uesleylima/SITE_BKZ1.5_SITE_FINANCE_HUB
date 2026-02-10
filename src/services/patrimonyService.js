import { supabase } from '@/lib/customSupabaseClient';

export const patrimonioService = {
  /**
   * Fetch all manual assets for a user
   */
  async getManualAssets(userId) {
    const { data, error } = await supabase
      .from('patrimonio_manual_assets')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  /**
   * Add a new manual asset
   */
  async addManualAsset(userId, assetData) {
    const { data, error } = await supabase
      .from('patrimonio_manual_assets')
      .insert([{ user_id: userId, ...assetData }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Update an existing asset
   */
  async updateManualAsset(assetId, assetData) {
    const { data, error } = await supabase
      .from('patrimonio_manual_assets')
      .update(assetData)
      .eq('id', assetId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Delete an asset
   */
  async deleteManualAsset(assetId) {
    const { error } = await supabase
      .from('patrimonio_manual_assets')
      .delete()
      .eq('id', assetId);

    if (error) throw error;
  },

  /**
   * Calculate total patrimony (Financial + Manual)
   * UPDATED: Uses user_investments instead of portfolio_usuario for accurate financial totals
   */
  async calculateTotalPatrimony(userId) {
    // 1. Get Financial Portfolio Total (Live from user_investments)
    // user_investments table HAS user_id column, so this is safe.
    const { data: investments } = await supabase
      .from('user_investments')
      .select('amount_invested')
      .eq('user_id', userId);

    const financialTotal = investments?.reduce((sum, item) => sum + (Number(item.amount_invested) || 0), 0) || 0;

    // 2. Get Manual Assets Total
    // patrimonio_manual_assets table HAS user_id column, so this is safe.
    const { data: manualAssets } = await supabase
      .from('patrimonio_manual_assets')
      .select('estimated_value')
      .eq('user_id', userId);

    const manualTotal = manualAssets?.reduce((sum, item) => sum + Number(item.estimated_value), 0) || 0;

    return {
      financial: Number(financialTotal),
      manual: Number(manualTotal),
      total: Number(financialTotal) + Number(manualTotal)
    };
  },

  /**
   * Create a snapshot of current patrimony for history
   */
  async createSnapshot(userId) {
    const totals = await this.calculateTotalPatrimony(userId);

    const { error } = await supabase
      .from('patrimonio_snapshots')
      .insert({
        user_id: userId,
        snapshot_date: new Date(),
        investimentos_financeiros: totals.financial,
        ativos_manuais: totals.manual,
        patrimonio_total: totals.total
      });

    if (error) throw error;
  },

  /**
   * Get history for charts
   */
  async getHistory(userId) {
    const { data, error } = await supabase
      .from('patrimonio_snapshots')
      .select('*')
      .eq('user_id', userId)
      .order('snapshot_date', { ascending: true })
      .limit(12); // Last 12 snapshots

    if (error) throw error;
    return data;
  },

  /**
   * Calculate evolution based on history
   */
  async getPatrimonyEvolution(userId) {
    const { data: history, error } = await supabase
      .from('patrimonio_snapshots')
      .select('*')
      .eq('user_id', userId)
      .order('snapshot_date', { ascending: true });

    if (error) throw error;

    if (!history || history.length < 2) {
      return { totalChange: 0, financialChange: 0, manualChange: 0 };
    }

    const current = history[history.length - 1];
    const previous = history[history.length - 2];

    const calcPct = (curr, prev) => {
      if (!prev || Number(prev) === 0) return 0;
      return ((Number(curr) - Number(prev)) / Number(prev)) * 100;
    };

    return {
      totalChange: calcPct(current.patrimonio_total, previous.patrimonio_total),
      financialChange: calcPct(current.investimentos_financeiros, previous.investimentos_financeiros),
      manualChange: calcPct(current.ativos_manuais, previous.ativos_manuais)
    };
  },

  /**
   * Subscribe to changes in patrimony related tables
   */
  subscribeToPatrimonyUpdates(userId, callback) {
    const channel = supabase
      .channel('patrimony-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'patrimonio_manual_assets', filter: `user_id=eq.${userId}` },
        () => callback()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'user_investments', filter: `user_id=eq.${userId}` },
        () => callback()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }
};