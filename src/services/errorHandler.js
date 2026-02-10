import { supabase } from '@/lib/customSupabaseClient';

export const errorHandler = {
  types: {
    CONNECTION: 'CONNECTION_ERROR',
    AUTH: 'AUTH_ERROR',
    VALIDATION: 'VALIDATION_ERROR',
    RATE_LIMIT: 'RATE_LIMIT_ERROR',
    TIMEOUT: 'TIMEOUT_ERROR',
    CONFLICT: 'CONFLICT_ERROR',
    PERMISSION: 'PERMISSION_ERROR',
    UNKNOWN: 'UNKNOWN_ERROR'
  },

  classifyError(error) {
    if (!error) return this.types.UNKNOWN;
    const msg = error.message?.toLowerCase() || '';
    const status = error.status || error.response?.status;
    const code = error.code; // Supabase/Postgres error codes

    if (msg.includes('network') || msg.includes('failed to fetch')) return this.types.CONNECTION;
    if (status === 401 || status === 403) return this.types.AUTH;
    if (code === '42501') return this.types.PERMISSION; // RLS Violation
    if (status === 400 || status === 422) return this.types.VALIDATION;
    if (status === 429) return this.types.RATE_LIMIT;
    if (status === 408 || msg.includes('timeout')) return this.types.TIMEOUT;
    if (status === 409) return this.types.CONFLICT;

    return this.types.UNKNOWN;
  },

  async logError(error, context = {}) {
    console.error('System Error:', error, context);
    
    try {
      // Persist error log to Supabase if possible
      // We use a try-catch here to prevent infinite loops if logging itself fails due to RLS
      const { error: logError } = await supabase.from('logs_sincronizacao').insert([{
        tipo_operacao: context.operation || 'system_error',
        status: 'erro',
        mensagem_erro: error.message || 'Erro desconhecido',
        dados_enviados: context.data ? JSON.stringify(context.data) : null,
        data_operacao: new Date().toISOString()
      }]);

      if (logError) {
        console.warn('Failed to persist error log to database:', logError.message);
      }
    } catch (loggingError) {
      console.warn('Failed to attempt error logging:', loggingError);
    }

    return this.classifyError(error);
  },

  getUserMessage(error) {
    const type = this.classifyError(error);
    switch (type) {
      case this.types.CONNECTION: return "Erro de conexão. Verifique sua internet.";
      case this.types.AUTH: return "Erro de autenticação. Verifique suas credenciais.";
      case this.types.PERMISSION: return "Permissão negada. Você não tem acesso para realizar esta ação.";
      case this.types.RATE_LIMIT: return "Muitas requisições. Aguarde um momento.";
      case this.types.VALIDATION: return "Dados inválidos. Verifique as informações enviadas.";
      default: return error.message || "Ocorreu um erro inesperado. Tente novamente.";
    }
  }
};

export default errorHandler;