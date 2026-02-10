import { supabase } from '@/lib/customSupabaseClient';

export const seuInvestimentosService = {
  // Generic load for the entire record
  async loadSeuInvestimentos(userId) {
    try {
      const { data, error } = await supabase
        .from('investimentos_r1_fases')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error loading investments data:', error);
      throw error;
    }
  },

  // Load Understanding You data (Renda and Outras Rendas)
  async loadUnderstandingYouData(userId) {
    try {
      // Updated to include all necessary columns and avoid 'vida_financeira'
      const { data, error } = await supabase
        .from('entendendo_voce')
        .select('renda_mensal_liquida, valor_aluguel_mensal, valor_bonus_anual, valor_plr_anual, renda_mensal_principal_conjuge, outras_rendas_conjuge_mensal, outras_fontes_renda, dividas_atuais_total, patrimonio_estimado_total, objetivo_principal, objetivo_descricao, confirmacao_dados, status_final')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) throw error;
      
      // Normalize 'outras_fontes_renda' if it's JSONB
      const outrasRendas = Array.isArray(data?.outras_fontes_renda) 
        ? data.outras_fontes_renda 
        : [];

      return {
        renda: data || {},
        outrasRendas
      };
    } catch (error) {
      console.error('Error loading Understanding You data:', error);
      return { renda: {}, outrasRendas: [] };
    }
  },

  // New method for Future Revenue (Table based)
  async saveReceitasFuturas(userId, receitasFuturas) {
    try {
      // We'll perform upserts. 
      // Note: This naive approach loops. For better performance with many rows, use a bulk upsert if array is large.
      // Assuming small array for UI.
      
      if (!receitasFuturas || receitasFuturas.length === 0) return;

      const payload = receitasFuturas.map(item => ({
        id: item.id || undefined, // Allow Supabase to gen ID if missing (though usually frontend generates UUID)
        user_id: userId,
        carteira_id: item.carteira_id,
        tipo: item.tipo,
        descricao: item.descricao,
        valor_estimado: item.valor_estimado,
        data_inicio: item.data_inicio || item.dataEstimada, // Handle both field names if varied
        data_fim: item.data_fim,
        frequencia: item.frequencia,
        observacoes: item.observacoes,
        status: item.status || 'ativo',
        updated_at: new Date().toISOString()
      }));

      const { data, error } = await supabase
        .from('receitas_futuras')
        .upsert(payload, { onConflict: 'id' })
        .select();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error saving Receitas Futuras:', error);
      throw error;
    }
  },

  async deleteReceitaFutura(id) {
    try {
      const { error } = await supabase
        .from('receitas_futuras')
        .delete()
        .eq('id', id);
      if (error) throw error;
    } catch (error) {
       console.error('Error deleting receita futura:', error);
       throw error;
    }
  },

  async getReceitasFuturas(userId) {
    try {
      const { data, error } = await supabase
        .from('receitas_futuras')
        .select('*')
        .eq('user_id', userId);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error loading Receitas Futuras:', error);
      return [];
    }
  },

  async loadAllPhases(userId) {
    try {
        const [investimentosData, understandingData, receitasData] = await Promise.all([
            this.loadSeuInvestimentos(userId),
            this.loadUnderstandingYouData(userId),
            this.getReceitasFuturas(userId)
        ]);

        return {
            ...investimentosData,
            fase_1_perfil: investimentosData?.fase_1_perfil || {},
            fase_2_instituicoes: investimentosData?.fase_2_instituicoes || [],
            fase_3_carteiras: investimentosData?.fase_3_carteiras || {},
            fase_4_negocios: investimentosData?.fase_4_negocios || [],
            fase_5_imoveis: investimentosData?.fase_5_imoveis || [],
            fase_6_resumo: investimentosData?.fase_6_resumo || {},
            renda: understandingData.renda,
            outrasRendas: understandingData.outrasRendas,
            receitasFuturas: receitasData
        };
    } catch (error) {
        console.error('Error loading ALL phases data:', error);
        throw error;
    }
  },

  // Save Phase 1
  async saveFase1(userId, perfilData, isComplete = false) {
    try {
      const payload = {
        user_id: userId,
        fase_1_perfil: perfilData,
        fase_1_completa: isComplete,
        updated_at: new Date().toISOString()
      };

      if (isComplete) {
        payload.fase_atual = 2;
        payload.progresso_percentual = 14; 
      }

      const { data, error } = await supabase
        .from('investimentos_r1_fases')
        .upsert(payload, { onConflict: 'user_id' })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error saving Fase 1:', error);
      throw error;
    }
  },

  // Save Phase 2
  async saveFase2(userId, instituicoesData, isComplete = false) {
    try {
      const payload = {
        user_id: userId,
        fase_2_instituicoes: instituicoesData,
        fase_2_completa: isComplete,
        updated_at: new Date().toISOString()
      };

      if (isComplete) {
        payload.fase_atual = 3;
        payload.progresso_percentual = 28;
      }

      const { data, error } = await supabase
        .from('investimentos_r1_fases')
        .upsert(payload, { onConflict: 'user_id' })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error saving Fase 2:', error);
      throw error;
    }
  },

  // Save Phase 3
  async saveFase3(userId, carteirasData, isComplete = false) {
    try {
      const payload = {
        user_id: userId,
        fase_3_carteiras: carteirasData,
        fase_3_completa: isComplete,
        updated_at: new Date().toISOString()
      };

      if (isComplete) {
        payload.fase_atual = 4;
        payload.progresso_percentual = 42; 
      }

      const { data, error } = await supabase
        .from('investimentos_r1_fases')
        .upsert(payload, { onConflict: 'user_id' })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error saving Fase 3:', error);
      throw error;
    }
  },

  // Save Phase 4
  async saveFase4(userId, negociosData, isComplete = false) {
    try {
      const payload = {
        user_id: userId,
        fase_4_negocios: negociosData,
        fase_4_completa: isComplete,
        updated_at: new Date().toISOString()
      };

      if (isComplete) {
        payload.fase_atual = 5; // Should ideally map to "4.5" logic but integer based, usually means next step
        payload.progresso_percentual = 57; 
      }

      const { data, error } = await supabase
        .from('investimentos_r1_fases')
        .upsert(payload, { onConflict: 'user_id' })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error saving Fase 4:', error);
      throw error;
    }
  },

  // Save Phase 5
  async saveFase5(userId, imoveisData, isComplete = false) {
    try {
      const payload = {
        user_id: userId,
        fase_5_imoveis: imoveisData,
        fase_5_completa: isComplete,
        updated_at: new Date().toISOString()
      };

      if (isComplete) {
        payload.fase_atual = 7; // Skipping 6 if 6 is Imoveis (actually phase IDs are confusing, let's trust percentage)
        payload.progresso_percentual = 85; 
      }

      const { data, error } = await supabase
        .from('investimentos_r1_fases')
        .upsert(payload, { onConflict: 'user_id' })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error saving Fase 5:', error);
      throw error;
    }
  },

  // Save Phase 6 (Final)
  async saveFase6(userId, resumoData, isComplete = false) {
    try {
      const payload = {
        user_id: userId,
        fase_6_resumo: resumoData,
        fase_6_completa: isComplete,
        updated_at: new Date().toISOString()
      };

      if (isComplete) {
        payload.fase_atual = 7; 
        payload.progresso_percentual = 100;
      }

      const { data, error } = await supabase
        .from('investimentos_r1_fases')
        .upsert(payload, { onConflict: 'user_id' })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error saving Fase 6:', error);
      throw error;
    }
  },

  // Upload Relatorio
  async uploadRelatorio(userId, instId, file) {
    try {
      const timestamp = Date.now();
      const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const fileName = `${userId}/${instId}/${timestamp}_${sanitizedName}`;
      
      const { data, error } = await supabase.storage
        .from('relatorios_investimentos')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) throw error;

      return { 
        name: file.name,
        size: file.size,
        type: file.type,
        storage_path: data.path,
        uploaded_at: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error uploading report:', error);
      throw error;
    }
  },
  
  // Finalize (Wrapper for saveFase6 basically, or marking global status)
  async finalizeSeuInvestimentos(userId, allData) {
      return this.saveFase6(userId, { ...allData, status: 'finalized' }, true);
  },
  
  // Backwards compatibility/migration method - if previously used draft saving
  async saveSeuInvestimentosDraft(userId, formData, currentPhaseIndex) {
      try {
        const payload = {
            user_id: userId,
            updated_at: new Date().toISOString(),
            fase_atual: currentPhaseIndex + 1 // Convert 0-based index to 1-based phase
        };
        
        if (formData.perfil) payload.fase_1_perfil = formData.perfil;
        if (formData.instituicoes) payload.fase_2_instituicoes = formData.instituicoes;
        if (formData.carteiras) payload.fase_3_carteiras = formData.carteiras;
        if (formData.negocios) payload.fase_4_negocios = formData.negocios;
        if (formData.imoveis) payload.fase_5_imoveis = formData.imoveis;
        
        const { data, error } = await supabase
            .from('investimentos_r1_fases')
            .upsert(payload, { onConflict: 'user_id' })
            .select()
            .single();
            
        if (error) throw error;
        return data;
      } catch (error) {
          console.error('Error saving draft:', error);
          throw error;
      }
  }
};