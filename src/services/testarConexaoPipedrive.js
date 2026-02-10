import { supabase } from '@/lib/customSupabaseClient';

export const testarConexaoPipedrive = {
  /**
   * Testa a conexão com o Pipedrive usando a API Key fornecida.
   * Utiliza o proxy (Edge Function) para evitar problemas de CORS.
   * 
   * @param {string} apiKey - A chave de API a ser testada
   * @returns {Promise<{sucesso: boolean, erro?: string, status?: number, usuario?: string, email?: string}>}
   */
  async testarConexao(apiKey) {
    try {
      // Usamos a função pipedrive-proxy para fazer a chamada segura
      // Passamos o token explicitamente para testar ESTA chave, não a salva no banco
      const { data, error } = await supabase.functions.invoke('pipedrive-proxy', {
        body: {
          endpoint: '/users/me',
          method: 'GET',
          token: apiKey 
        }
      });

      if (error) {
        console.error('Erro ao invocar pipedrive-proxy:', error);
        
        // Tenta extrair mensagem de erro do corpo se disponível
        let errorMsg = 'Erro de conexão com o servidor de validação.';
        try {
            if (error.context) {
                const body = await error.context.json();
                if (body && body.error) errorMsg = body.error;
            }
        } catch (e) {}

        return {
          sucesso: false,
          erro: errorMsg,
          status: 500
        };
      }

      // Verifica se o proxy retornou sucesso: false (ex: Pipedrive recusou a chave)
      if (!data.success) {
        const errorStr = data.error || '';
        
        // Tratamento específico para erro 401 (Unauthorized)
        if (errorStr.includes('401') || errorStr.toLowerCase().includes('unauthorized') || errorStr.includes('inválida')) {
           return {
             sucesso: false,
             erro: 'API Key inválida ou expirada (401). Verifique suas credenciais.',
             status: 401
           };
        }

        return {
          sucesso: false,
          erro: errorStr || 'Erro desconhecido ao validar API Key.',
          status: 400
        };
      }

      // Sucesso!
      return {
        sucesso: true,
        usuario: data.data?.name,
        email: data.data?.email
      };

    } catch (err) {
      console.error('Erro inesperado no teste de conexão:', err);
      return {
        sucesso: false,
        erro: err.message || 'Erro inesperado.',
        status: 500
      };
    }
  }
};