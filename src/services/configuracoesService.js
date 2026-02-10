import { supabase } from '@/lib/customSupabaseClient';

export const configuracoesService = {
  
  /**
   * Obtém o valor de uma configuração específica pela chave
   */
  async obterConfiguracao(chave) {
    try {
      // Usamos .maybeSingle() em vez de .single()
      // .single() lança erro se não encontrar nada (PGRST116)
      // .maybeSingle() retorna null data e null error se não encontrar nada
      const { data, error } = await supabase
        .from('configuracoes_site')
        .select('valor')
        .eq('chave', chave)
        .maybeSingle();
      
      if (error) {
        console.error(`Erro ao buscar config ${chave}:`, error);
        return null;
      }
      
      // Se data for null (não encontrou a row), retorna null
      if (!data) return null;
      
      return data.valor;
    } catch (error) {
      console.error('Erro no serviço de configurações:', error);
      return null;
    }
  },

  /**
   * Atualiza o valor de uma configuração
   */
  async atualizarConfiguracao(chave, valor, userId = null) {
    try {
      // 1. Buscar valor antigo para log
      const valorAntigo = await this.obterConfiguracao(chave);

      // 2. Atualizar ou Inserir (Upsert)
      const { data, error } = await supabase
        .from('configuracoes_site')
        .upsert({ 
          chave, 
          valor, 
          updated_at: new Date() 
        }, { onConflict: 'chave' })
        .select()
        .single();

      if (error) throw error;

      // 3. Gerar Log (se userId fornecido)
      if (userId) {
        await supabase.from('logs_configuracoes').insert({
          admin_id: userId,
          chave,
          valor_antigo: valorAntigo || '',
          valor_novo: valor,
          acao: 'update'
        });
      }

      return data;
    } catch (error) {
      console.error('Erro ao atualizar configuração:', error);
      throw error;
    }
  },

  /**
   * Realiza upload do logo e atualiza a configuração
   */
  async fazerUploadLogo(arquivo, userId) {
    try {
      const fileExt = arquivo.name.split('.').pop();
      const fileName = `logo-${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      // 1. Upload para Storage
      const { error: uploadError } = await supabase.storage
        .from('logos')
        .upload(filePath, arquivo, {
          upsert: true
        });

      if (uploadError) throw uploadError;

      // 2. Obter URL Pública
      const { data: { publicUrl } } = supabase.storage
        .from('logos')
        .getPublicUrl(filePath);

      // 3. Atualizar tabela de configurações
      await this.atualizarConfiguracao('logo_url', publicUrl, userId);

      return publicUrl;
    } catch (error) {
      console.error('Erro no upload do logo:', error);
      throw error;
    }
  },

  /**
   * Remove o logo atual (limpa a URL no banco)
   */
  async deletarLogo(userId) {
    try {
      // Não deletamos fisicamente do storage para manter histórico se necessário,
      // ou podemos implementar limpeza depois. Por enquanto, apenas limpamos a referência.
      await this.atualizarConfiguracao('logo_url', '', userId);
      return true;
    } catch (error) {
      throw error;
    }
  }
};