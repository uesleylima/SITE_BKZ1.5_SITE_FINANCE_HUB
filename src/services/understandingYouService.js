
import { supabase } from '@/lib/customSupabaseClient';

export const understandingYouService = {
  /**
   * Loads the user's "Understanding You" data.
   * Consolidated source: public.entendendo_voce
   * @param {string} userId
   * @returns {Promise<Object|null>} The data object or null if not found.
   */
  async loadUnderstandingYou(userId) {
    if (!userId) {
      console.warn('loadUnderstandingYou called without userId');
      return null;
    }

    try {
      // Fetching from consolidated table
      const { data, error } = await supabase
        .from('entendendo_voce')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        console.error('Error loading Understanding You data:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Unexpected error loading Understanding You data:', error);
      return null;
    }
  },

  /**
   * Saves a draft of the "Understanding You" data.
   * @param {string} userId
   * @param {Object} formData
   * @returns {Promise<Object>} The saved record.
   */
  async saveUnderstandingYouDraft(userId, formData) {
    if (!userId) return null;

    try {
      const { data: existingData } = await supabase
        .from('entendendo_voce')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle();

      const payload = {
        user_id: userId,
        ...formData, 
        updated_at: new Date().toISOString()
      };
      
      delete payload.id; 
      
      if (existingData) {
        const { data, error } = await supabase
            .from('entendendo_voce')
            .update(payload)
            .eq('user_id', userId)
            .select()
            .maybeSingle();
            
        if (error) throw error;
        return data;
      } else {
        const { data, error } = await supabase
            .from('entendendo_voce')
            .insert(payload)
            .select()
            .maybeSingle();
            
        if (error) throw error;
        return data;
      }
    } catch (error) {
      console.error('Error saving Understanding You draft:', error);
      throw error;
    }
  },

  /**
   * Finalizes the "Understanding You" journey.
   * @param {string} userId
   * @param {Object} formData
   * @returns {Promise<Object>} The saved record.
   */
  async finalizeUnderstandingYou(userId, formData) {
    if (!userId) return null;

    try {
      const payload = {
        ...formData,
        status_final: 'confirmado',
        updated_at: new Date().toISOString(),
        data_confirmacao: new Date().toISOString()
      };
      
      delete payload.id;
      delete payload.user_id;

      const { data, error } = await supabase
        .from('entendendo_voce')
        .update(payload)
        .eq('user_id', userId)
        .select()
        .maybeSingle();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error finalizing Understanding You:', error);
      throw error;
    }
  },

  /**
   * Gets the current status of the "Understanding You" journey.
   * @param {string} userId
   * @returns {Promise<string|null>} status or null.
   */
  async getUnderstandingYouStatus(userId) {
    if (!userId) return null;

    try {
      const { data, error } = await supabase
        .from('entendendo_voce')
        .select('status_final')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) throw error;
      return data ? data.status_final : null;
    } catch (error) {
      console.error('Error getting Understanding You status:', error);
      return null;
    }
  },
  
  /**
   * Helper to calculate total expenses from individual fields if needed
   * Can be used by frontend components
   */
  calculateTotalExpenses(data) {
    if (!data) return 0;
    return (
      (Number(data.despesa_habitacao) || 0) +
      (Number(data.despesa_alimentacao) || 0) +
      (Number(data.despesa_transporte) || 0) +
      (Number(data.despesa_saude) || 0) +
      (Number(data.despesa_educacao) || 0) +
      (Number(data.despesa_lazer) || 0) +
      (Number(data.despesa_outras) || 0)
    );
  }
};
