import { supabase } from '@/lib/customSupabaseClient';

/**
 * Serviço de Logging para integrações e operações críticas
 */
export const loggerService = {
  /**
   * Registra uma requisição para serviço externo
   */
  async logRequisicao(tipo, endpoint, metodo, dados) {
    try {
      const { data, error } = await supabase
        .from('logs_pipedrive')
        .insert({
          tipo: 'requisicao',
          endpoint,
          metodo,
          dados_enviados: dados,
          sucesso: null, // Pendente
          tentativas: 1
        })
        .select()
        .single();

      if (error) console.error('Erro ao logar requisição:', error);
      return data?.id;
    } catch (e) {
      console.error('Erro crítico no logger:', e);
      return null;
    }
  },

  /**
   * Registra a resposta de um serviço externo
   */
  async logResposta(logId, resposta, statusCode, sucesso = true) {
    if (!logId) return;

    try {
      await supabase
        .from('logs_pipedrive')
        .update({
          tipo: sucesso ? 'sucesso' : 'erro',
          dados_recebidos: resposta,
          status_code: statusCode,
          sucesso: sucesso,
          erro: sucesso ? null : (resposta?.error || 'Erro desconhecido')
        })
        .eq('id', logId);
    } catch (e) {
      console.error('Erro crítico no logger (resposta):', e);
    }
  },

  /**
   * Registra erro direto sem requisição prévia ou falha de rede
   */
  async logErro(tipo, erro, dadosContexto = {}) {
    try {
      await supabase
        .from('logs_pipedrive')
        .insert({
          tipo: 'erro_sistema',
          erro: erro.message || JSON.stringify(erro),
          dados_enviados: dadosContexto,
          sucesso: false
        });
    } catch (e) {
      console.error('Erro crítico no logger (erro):', e);
    }
  },

  /**
   * Registra um fallback (salvamento local quando a API falha)
   */
  async logFallback(dados, motivo) {
    try {
      await supabase
        .from('logs_pipedrive')
        .insert({
          tipo: 'fallback_supabase',
          erro: motivo,
          dados_enviados: dados,
          sucesso: true // Sucesso parcial (salvo localmente)
        });
    } catch (e) {
      console.error('Erro crítico no logger (fallback):', e);
    }
  }
};