
import { supabase } from '@/lib/customSupabaseClient';
import { withRetry } from '@/services/retryService';

export const diagnosticService = {
  // Buscar diagnóstico por ID do Cliente
  async getByClienteId(clienteId) {
    return withRetry(async () => {
      try {
        const { data, error } = await supabase
          .from('diagnosticos_financeiros') // ✅ CORRIGIDO: Nome da tabela plural
          .select('*')
          .eq('cliente_id', clienteId)
          .maybeSingle(); // Usa maybeSingle para evitar erro PGRST116 se não existir
        
        if (error) throw error;
        return data;
      } catch (error) {
        console.error(`Erro ao buscar diagnóstico para cliente ${clienteId}:`, error);
        throw error;
      }
    });
  },

  // Criar novo diagnóstico
  async create(diagnosticData) {
    return withRetry(async () => {
      try {
        // Garantir que campos obrigatórios existam
        const payload = {
            ...diagnosticData,
            data_criacao: new Date().toISOString(),
            data_atualizacao: new Date().toISOString(),
            status: diagnosticData.status || 'em_andamento'
        };

        const { data, error } = await supabase
          .from('diagnosticos_financeiros') // ✅ CORRIGIDO: Nome da tabela plural
          .insert([payload])
          .select()
          .single();

        if (error) throw error;
        return data;
      } catch (error) {
        console.error('Erro ao criar diagnóstico:', error);
        throw error;
      }
    });
  },

  // Atualizar diagnóstico existente
  async update(id, updates) {
    return withRetry(async () => {
      try {
        const payload = {
            ...updates,
            data_atualizacao: new Date().toISOString()
        };

        const { data, error } = await supabase
          .from('diagnosticos_financeiros') // ✅ CORRIGIDO: Nome da tabela plural
          .update(payload)
          .eq('id', id)
          .select()
          .single();

        if (error) throw error;
        return data;
      } catch (error) {
        console.error(`Erro ao atualizar diagnóstico ${id}:`, error);
        throw error;
      }
    });
  },
  
  // Buscar todos (Admin)
  async getAll(filters = {}) {
      return withRetry(async () => {
        try {
            let query = supabase
            .from('diagnosticos_financeiros') // ✅ CORRIGIDO: Nome da tabela plural
            .select('*, clientes_safras(nome, email)')
            .order('data_atualizacao', { ascending: false });

            if (filters.status) {
                query = query.eq('status', filters.status);
            }

            const { data, error } = await query;
            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Erro ao buscar lista de diagnósticos:', error);
            throw error;
        }
      });
  },

  // Busca por ID do diagnóstico
  async getById(id) {
    return withRetry(async () => {
        try {
            const { data, error } = await supabase
                .from('diagnosticos_financeiros') // ✅ CORRIGIDO: Nome da tabela plural
                .select('*')
                .eq('id', id)
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error(`Erro ao buscar diagnóstico ${id}:`, error);
            throw error;
        }
    });
  }
};
