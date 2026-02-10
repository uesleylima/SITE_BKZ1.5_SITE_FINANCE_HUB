
import { supabase } from '@/lib/customSupabaseClient';
import { metasUtils } from '@/utils/metasUtils';

export const metasService = {
  // Create
  async createMeta(userId, metaData) {
    try {
      // Ensure category is determined if not provided
      const categoria = metaData.categoria || (metasUtils?.determineCategoria ? metasUtils.determineCategoria(metaData.prazo_meses) : 'geral');
      
      const payload = {
        user_id: userId,
        titulo: metaData.titulo,
        descricao: metaData.descricao || '',
        valor_meta: Number(metaData.valor_meta || metaData.valor_total || 0),
        valor_atual: Number(metaData.valor_atual || 0),
        prazo_meses: Number(metaData.prazo_meses || 12),
        categoria,
        icone: metaData.icone || 'Target', // Ensure icone is passed
        status: 'active',
        created_at: new Date()
      };

      const { data, error } = await supabase
        .from('metas_financeiras')
        .insert([payload])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Erro ao criar meta:', err);
      throw err;
    }
  },

  // --- Phase 3 Methods Start ---

  async createMetaFromVoice(userId, transcript) {
    try {
      // 1. Log the voice attempt (optional, good for debugging/audit)
      const { data: logData, error: logError } = await supabase
        .from('voice_goals_logs')
        .insert([{
          user_id: userId,
          audio_transcript: transcript,
          status: 'processing',
          created_at: new Date()
        }])
        .select()
        .single();

      if (logError) console.warn('Erro ao logar voz:', logError);

      // 2. Parse transcript (Simple client-side parsing for demo, ideally server-side or AI)
      // Extract numbers: "cinquenta mil" -> 50000, "1000" -> 1000
      const numberMap = {
        'um': 1, 'uma': 1, 'dois': 2, 'duas': 2, 'três': 3, 'quatro': 4, 'cinco': 5,
        'seis': 6, 'sete': 7, 'oito': 8, 'nove': 9, 'dez': 10,
        'mil': 1000, 'milhão': 1000000, 'milhões': 1000000
      };

      // Simple regex extraction for amount (looks for R$ or numbers)
      const amountMatch = transcript.match(/R\$\s?([\d.,]+)|(\d+)\s?(mil|milhões|reais)/i);
      let amount = 0;
      if (amountMatch) {
         if (amountMatch[1]) amount = parseFloat(amountMatch[1].replace('.', '').replace(',', '.'));
         else if (amountMatch[2]) {
             const val = parseInt(amountMatch[2]);
             const multiplier = amountMatch[3]?.toLowerCase().includes('mil') ? 1000 : 
                                amountMatch[3]?.toLowerCase().includes('milh') ? 1000000 : 1;
             amount = val * multiplier;
         }
      }

      // Extract time (meses/anos)
      const timeMatch = transcript.match(/(\d+)\s?(mês|meses|ano|anos)/i);
      let months = 12;
      if (timeMatch) {
        const val = parseInt(timeMatch[1]);
        months = timeMatch[2].startsWith('ano') ? val * 12 : val;
      }

      // Determine title (remove common prefixes)
      let title = transcript
        .replace(/criar meta|nova meta|quero|gostaria de|para/gi, '')
        .replace(/R\$\s?[\d.,]+/gi, '') // remove explicit values
        .replace(/\d+\s?(mil|reais|anos|meses)/gi, '') // remove values/dates
        .trim();
        
      title = title.charAt(0).toUpperCase() + title.slice(1) || "Nova Meta por Voz";

      // 3. Create the meta
      const metaData = {
        titulo: title,
        valor_meta: amount || 1000, // Default if parsing fails
        prazo_meses: months,
        icone: 'Mic', // Icon specific for voice goals
        descricao: `Criado via voz: "${transcript}"`
      };
      
      const newMeta = await this.createMeta(userId, metaData);

      // 4. Update log status
      if (logData?.id) {
        await supabase
          .from('voice_goals_logs')
          .update({ 
            status: 'completed', 
            meta_id: newMeta.id, 
            parsed_data: metaData 
          })
          .eq('id', logData.id);
      }

      return newMeta;

    } catch (err) {
      console.error('Erro no processamento de voz:', err);
      throw err;
    }
  },

  async getEmailSuggestions(userId) {
    try {
      const { data, error } = await supabase
        .from('email_goal_suggestions')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'pending');

      if (error) throw error;
      return data || [];
    } catch (err) {
      console.error('Erro ao buscar sugestões de email:', err);
      return [];
    }
  },

  async acceptEmailSuggestion(suggestionId, metaData) {
    try {
      // 1. Create the meta
      const newMeta = await this.createMeta(metaData.user_id, metaData);

      // 2. Mark suggestion as accepted
      const { error } = await supabase
        .from('email_goal_suggestions')
        .update({ 
          status: 'accepted',
          meta_id: newMeta.id,
          processed_at: new Date()
        })
        .eq('id', suggestionId);

      if (error) throw error;
      return newMeta;
    } catch (err) {
      console.error('Erro ao aceitar sugestão:', err);
      throw err;
    }
  },

  async rejectEmailSuggestion(suggestionId) {
    try {
      const { error } = await supabase
        .from('email_goal_suggestions')
        .update({ 
          status: 'rejected',
          processed_at: new Date()
        })
        .eq('id', suggestionId);

      if (error) throw error;
      return true;
    } catch (err) {
      console.error('Erro ao rejeitar sugestão:', err);
      throw err;
    }
  },

  async createAutomaticContribution(userId, contributionData) {
    try {
      const { data, error } = await supabase
        .from('automatic_contributions')
        .insert([{
          user_id: userId,
          goal_id: contributionData.goal_id,
          amount: contributionData.amount,
          day_of_month: contributionData.day_of_month || 5, // Default day 5
          source_account: contributionData.source_account || 'Conta Principal',
          active: true,
          next_contribution_date: new Date(new Date().setDate(new Date().getDate() + 30)), // Mock next date
          created_at: new Date()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Erro ao criar aporte automático:', err);
      throw err;
    }
  },

  async getAutomaticContributions(goalId) {
    try {
      const { data, error } = await supabase
        .from('automatic_contributions')
        .select('*')
        .eq('goal_id', goalId)
        .eq('active', true);

      if (error) throw error;
      return data || [];
    } catch (err) {
      console.error('Erro ao buscar aportes automáticos:', err);
      return [];
    }
  },

  // --- Phase 3 Methods End ---

  // Read (List)
  async getMetas(userId) {
    try {
      const { data, error } = await supabase
        .from('metas_financeiras')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (err) {
      console.error('Erro ao buscar metas:', err);
      throw err;
    }
  },

  // Read (Single)
  async getMetaById(metaId) {
    try {
      const { data, error } = await supabase
        .from('metas_financeiras')
        .select('*')
        .eq('id', metaId)
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Erro ao buscar meta por ID:', err);
      throw err;
    }
  },

  // Update
  async updateMeta(metaId, metaData) {
    try {
      let updateData = { ...metaData };
      
      if (updateData.prazo_meses && metasUtils?.determineCategoria) {
        updateData.categoria = metasUtils.determineCategoria(updateData.prazo_meses);
      }
      
      updateData.updated_at = new Date();

      const { data, error } = await supabase
        .from('metas_financeiras')
        .update(updateData)
        .eq('id', metaId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Erro ao atualizar meta:', err);
      throw err;
    }
  },

  // Delete
  async deleteMeta(metaId) {
    try {
      const { error } = await supabase
        .from('metas_financeiras')
        .delete()
        .eq('id', metaId);

      if (error) throw error;
      return true;
    } catch (err) {
      console.error('Erro ao deletar meta:', err);
      throw err;
    }
  },

  // Complete
  async completeMeta(metaId) {
    try {
      const { data, error } = await supabase
        .from('metas_financeiras')
        .update({ 
          status: 'completed',
          data_conclusao: new Date(),
          updated_at: new Date()
        })
        .eq('id', metaId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Erro ao concluir meta:', err);
      throw err;
    }
  },

  // Subscribe to Realtime Changes
  subscribeToMetas(userId, callback) {
    const channel = supabase
      .channel(`metas-realtime-${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'metas_financeiras',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          callback(payload);
        }
      )
      .subscribe();

    // Return unsubscribe function
    return () => {
      supabase.removeChannel(channel);
    };
  },

  // Legacy/Alias methods to maintain compatibility if needed
  async addMeta(userId, metaData) {
    return this.createMeta(userId, metaData);
  },
  
  async addValorToMeta(metaId, novoValorTotal) {
    return this.updateMeta(metaId, { valor_atual: novoValorTotal });
  }
};
