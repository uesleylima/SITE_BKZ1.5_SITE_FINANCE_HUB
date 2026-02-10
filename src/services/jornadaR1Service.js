import { supabase } from '@/lib/customSupabaseClient';

export const jornadaR1Service = {
  /**
   * Ensures a record exists in 'clientes_safras' for the given userId.
   * This is required to satisfy the Foreign Key constraint on 'diagnosticos_financeiros'.
   * We enforce id = userId to satisfy the RLS on 'diagnosticos_financeiros' which expects cliente_id = auth.uid().
   */
  async ensureClientRecord(userId) {
    try {
      // 1. Check if client record already exists with the correct ID
      const { data: existing, error: fetchError } = await supabase
        .from('clientes_safras')
        .select('id')
        .eq('id', userId)
        .single();
      
      if (existing) return existing.id;
      
      // Ignore "Row not found" error (code PGRST116)
      if (fetchError && fetchError.code !== 'PGRST116') {
        console.error("Error checking client existence:", fetchError);
      }

      // 2. If not found, gather user details to create it
      let email = 'email@nao.informado';
      let nome = 'Novo Usuário';
      let phone = null;

      // Try fetching from public.users first
      const { data: publicUser } = await supabase
        .from('users')
        .select('email, full_name, phone')
        .eq('id', userId)
        .single();

      if (publicUser) {
          email = publicUser.email || email;
          nome = publicUser.full_name || nome;
          phone = publicUser.phone;
      } else {
          // Fallback to auth user metadata if public profile missing
          const { data: { user } } = await supabase.auth.getUser();
          if (user && user.id === userId) {
              email = user.email || email;
              nome = user.user_metadata?.full_name || user.user_metadata?.name || nome;
              phone = user.phone;
          }
      }
      
      // 3. Insert new client record
      // We explicitly set ID = userId to match Auth ID, satisfying both FK and RLS requirements
      const { data: newClient, error: insertError } = await supabase
        .from('clientes_safras')
        .insert([{
          id: userId, 
          user_id: userId,
          nome: nome,
          email: email,
          telefone: phone,
          status: 'novo',
          ativo: true,
          safra: new Date().getFullYear().toString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();
        
      if (insertError) {
         // If insert failed, maybe it was created concurrently? Try fetching again.
         if (insertError.code === '23505') { // Unique violation
             return userId;
         }
         console.error("Error creating client record:", insertError);
         throw insertError;
      }
      
      return newClient.id;
    } catch (error) {
      console.error("Critical error in ensureClientRecord:", error);
      throw error;
    }
  },

  /**
   * Carrega um diagnóstico existente ou cria um novo para o usuário.
   */
  async carregarOuCriarDiagnostico(userId, tipoJornada = 'R1_ENTENDENDO_VOCE') {
    try {
      console.log(`[JornadaR1] Buscando diagnóstico para usuário ${userId}, tipo ${tipoJornada}`);

      // STEP 0: Ensure the client record exists to avoid FK violation
      const clienteId = await this.ensureClientRecord(userId);

      // 1. Tentar encontrar diagnóstico existente em aberto (status != concluido)
      const { data: existentes, error: erroBusca } = await supabase
        .from('diagnosticos_financeiros')
        .select('*')
        .eq('cliente_id', clienteId)
        .neq('status', 'concluido')
        .order('data_atualizacao', { ascending: false })
        .limit(1);

      if (erroBusca && erroBusca.code !== 'PGRST116') {
        console.error('[JornadaR1] Erro ao buscar diagnóstico:', erroBusca);
        throw erroBusca;
      }

      // Se encontrou um diagnóstico em andamento, retorna ele
      if (existentes && existentes.length > 0) {
        console.log('[JornadaR1] Diagnóstico existente encontrado:', existentes[0].id);
        return existentes[0];
      }

      // 2. Se não existir, criar um novo
      console.log('[JornadaR1] Nenhum diagnóstico encontrado. Criando novo...');
      
      const novoDiagnostico = {
        cliente_id: clienteId,
        jornada_tipo: tipoJornada,
        fase_atual: 1,
        status: 'em_andamento',
        percentual_conclusao: 0,
        dados_pessoais: {},
        vida_profissional: {},
        investimentos: {},
        financas_pessoais: {},
        estrutura_familiar: {},
        metas_financeiras: {},
        data_criacao: new Date().toISOString(),
        data_atualizacao: new Date().toISOString()
      };

      const { data: criado, error: erroCriacao } = await supabase
        .from('diagnosticos_financeiros')
        .insert([novoDiagnostico])
        .select()
        .single();

      if (erroCriacao) {
        console.error('[JornadaR1] Erro ao criar diagnóstico:', erroCriacao);
        throw erroCriacao;
      }

      console.log('[JornadaR1] Novo diagnóstico criado com sucesso:', criado.id);
      return criado;

    } catch (error) {
      console.error('[JornadaR1] Erro crítico em carregarOuCriarDiagnostico:', error);
      throw error;
    }
  },

  /**
   * Atualiza os dados do diagnóstico conforme o usuário preenche.
   */
  async atualizarDiagnostico(id, dados, faseAtual) {
    try {
      if (!id) throw new Error('ID do diagnóstico é obrigatório para atualização.');

      const percentual = Math.min(100, Math.round((faseAtual / 4) * 100));

      const updateData = {
        fase_atual: faseAtual,
        percentual_conclusao: percentual,
        data_atualizacao: new Date().toISOString(), // Corrected column name
        dados_pessoais: dados.dados_pessoais || {},
        vida_profissional: dados.vida_profissional || {},
        investimentos: dados.investimentos || {},
        financas_pessoais: dados.financas_pessoais || {},
        estrutura_familiar: dados.estrutura_familiar || {},
        metas_financeiras: dados.metas_financeiras || {}
      };

      const { data, error } = await supabase
        .from('diagnosticos_financeiros')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error(`[JornadaR1] Erro ao atualizar diagnóstico ${id}:`, error);
        throw error;
      }

      return data;

    } catch (error) {
      console.error('[JornadaR1] Erro crítico em atualizarDiagnostico:', error);
      throw error;
    }
  },

  /**
   * Finaliza a jornada, marcando o status como concluído.
   */
  async finalizarJornada(id) {
    try {
      if (!id) throw new Error('ID do diagnóstico é obrigatório para finalização.');

      const { data, error } = await supabase
        .from('diagnosticos_financeiros')
        .update({
          status: 'concluido',
          percentual_conclusao: 100,
          data_preenchimento: new Date().toISOString(),
          data_atualizacao: new Date().toISOString() // Corrected column name
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error(`[JornadaR1] Erro ao finalizar diagnóstico ${id}:`, error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('[JornadaR1] Erro crítico em finalizarJornada:', error);
      throw error;
    }
  }
};