
import { supabase } from '@/lib/customSupabaseClient';

export const receitasComplementaresService = {
  /**
   * Load active recipes for a user
   * @param {string} userId 
   * @returns {Promise<Array>}
   */
  async loadReceitasComplementares(userId) {
    if (!userId) throw new Error("User ID required");

    try {
      const { data, error } = await supabase
        .from('receitas_complementares')
        .select('*')
        .eq('user_id', userId)
        .eq('ativo', true)
        .order('data_criacao', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('[receitasComplementaresService] Error loading data:', error);
      throw error;
    }
  },

  /**
   * Create a new recipe
   * @param {string} userId 
   * @param {Object} receita { descricao, valor_mensal, categoria }
   * @returns {Promise<Object>}
   */
  async createReceitaComplementar(userId, receita) {
    if (!userId) throw new Error("User ID required");
    if (!receita.descricao || !receita.valor_mensal) throw new Error("Missing required fields");

    try {
      const payload = {
        user_id: userId,
        descricao: receita.descricao,
        valor_mensal: parseFloat(receita.valor_mensal),
        categoria: receita.categoria || 'Outros',
        ativo: true
      };

      const { data, error } = await supabase
        .from('receitas_complementares')
        .insert([payload])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('[receitasComplementaresService] Error creating data:', error);
      throw error;
    }
  },

  /**
   * Update an existing recipe
   * @param {string} id 
   * @param {Object} updates 
   * @returns {Promise<Object>}
   */
  async updateReceitaComplementar(id, updates) {
    if (!id) throw new Error("ID required");

    try {
      const { data, error } = await supabase
        .from('receitas_complementares')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('[receitasComplementaresService] Error updating data:', error);
      throw error;
    }
  },

  /**
   * Soft delete a recipe
   * @param {string} id 
   * @returns {Promise<boolean>}
   */
  async deleteReceitaComplementar(id) {
    if (!id) throw new Error("ID required");

    try {
      // Soft delete by setting ativo = false
      const { error } = await supabase
        .from('receitas_complementares')
        .update({ ativo: false })
        .eq('id', id);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('[receitasComplementaresService] Error deleting data:', error);
      throw error;
    }
  },

  /**
   * Calculate total from a list of recipes
   * @param {Array} receitas 
   * @returns {number}
   */
  calculateTotal(receitas) {
    if (!Array.isArray(receitas)) return 0;
    return receitas.reduce((acc, curr) => acc + (Number(curr.valor_mensal) || 0), 0);
  }
};
