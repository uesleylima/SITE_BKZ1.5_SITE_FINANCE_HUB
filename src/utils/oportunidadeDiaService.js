import { supabase } from '@/lib/customSupabaseClient';

export const oportunidadeDiaService = {
  async getOpportunities() {
    const { data, error } = await supabase
      .from('odd_opportunities')
      .select('*')
      .order('id');
    if (error) throw error;
    return data;
  },

  async getResults() {
    const { data, error } = await supabase
      .from('odd_trade_results')
      .select('*')
      .order('date', { ascending: false });
    if (error) throw error;
    return data;
  },

  async createOpportunity(opp) {
    const { error } = await supabase.from('odd_opportunities').insert([opp]);
    if (error) throw error;
  },

  async updateOpportunity(id, updates) {
    const { error } = await supabase
      .from('odd_opportunities')
      .update(updates)
      .eq('id', id);
    if (error) throw error;
  },

  async deleteOpportunity(id) {
    const { error } = await supabase.from('odd_opportunities').delete().eq('id', id);
    if (error) throw error;
  },

  async createResult(result) {
    const { error } = await supabase.from('odd_trade_results').insert([result]);
    if (error) throw error;
  },

  async deleteResult(id) {
    const { error } = await supabase.from('odd_trade_results').delete().eq('id', id);
    if (error) throw error;
  }
};