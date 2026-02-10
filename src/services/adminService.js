import { supabase } from '@/lib/customSupabaseClient';
import { withRetry } from '@/services/retryService';

export const adminService = {
  // --- Dashboard Metrics ---
  async getDashboardMetrics() {
    return withRetry(async () => {
      try {
        const [jornadas, clientes, users] = await Promise.all([
          supabase.from('diagnosticos_financeiros').select('id, status, percentual_conclusao', { count: 'exact' }),
          supabase.from('clientes_safras').select('id, safra', { count: 'exact' }),
          supabase.from('admin_users').select('id', { count: 'exact' })
        ]);

        const jornadasData = jornadas.data || [];
        const completas = jornadasData.filter(j => j.status === 'concluido').length;
        const emProgresso = jornadasData.filter(j => j.status === 'em_andamento').length;

        return {
          totalJornadas: jornadas.count || 0,
          jornadasCompletas: completas,
          jornadasEmProgresso: emProgresso,
          totalClientes: clientes.count || 0,
          taxaConclusao: jornadas.count ? Math.round((completas / jornadas.count) * 100) : 0,
          totalAdmins: users.count || 0
        };
      } catch (error) {
        console.error('Erro ao buscar métricas:', error);
        throw error;
      }
    });
  },

  // --- Clients ---
  async getClientes(filters = {}) {
    return withRetry(async () => {
      try {
        let query = supabase.from('clientes_safras').select('*').order('created_at', { ascending: false });
        
        if (filters.status) query = query.eq('status', filters.status);
        if (filters.safra) query = query.eq('safra', filters.safra);
        if (filters.search) query = query.ilike('nome', `%${filters.search}%`);

        const { data, error } = await query;
        if (error) throw error;
        return data;
      } catch (err) {
        console.error('Erro ao buscar clientes:', err);
        throw err;
      }
    });
  },

  async createCliente(clienteData) {
    return withRetry(async () => {
      try {
        const { data, error } = await supabase.from('clientes_safras').insert([clienteData]).select().single();
        if (error) throw error;
        return data;
      } catch (err) {
        console.error('Erro ao criar cliente:', err);
        throw err;
      }
    });
  },

  async updateCliente(id, clienteData) {
    return withRetry(async () => {
      try {
        const { data, error } = await supabase.from('clientes_safras').update(clienteData).eq('id', id).select().single();
        if (error) throw error;
        return data;
      } catch (err) {
        console.error('Erro ao atualizar cliente:', err);
        throw err;
      }
    });
  },

  // --- Jornadas ---
  async getJornadas(filters = {}) {
    return withRetry(async () => {
      try {
        let query = supabase
          .from('diagnosticos_financeiros')
          .select('*, clientes_safras(nome, email)')
          .order('data_atualizacao', { ascending: false });

        if (filters.status) query = query.eq('status', filters.status);
        
        const { data, error } = await query;
        
        if (!error) return data;

        // Fallback manual join
        const { data: jornadas, error: jError } = await supabase
          .from('diagnosticos_financeiros')
          .select('*')
          .order('data_atualizacao', { ascending: false });
          
        if (jError) throw jError;

        const { data: clients } = await supabase.from('clientes_safras').select('id, nome, email');
        const clientMap = (clients || []).reduce((acc, c) => ({ ...acc, [c.id]: c }), {});

        return jornadas.map(j => ({
          ...j,
          clientes_safras: clientMap[j.cliente_id] || { nome: 'Cliente Desconhecido', email: '' }
        }));

      } catch (err) {
        console.error("Error fetching jornadas:", err);
        throw err;
      }
    });
  },

  // --- Users & Permissions ---
  async getUsers() {
    return withRetry(async () => {
      try {
        // Fetch profiles and admin_users separately since there is no foreign key relationship defined
        // between 'profiles' and 'admin_users' in the schema cache that allows a direct join.
        const [profilesResponse, adminUsersResponse] = await Promise.all([
          supabase.from('profiles').select('*'),
          supabase.from('admin_users').select('*')
        ]);

        if (profilesResponse.error) throw profilesResponse.error;
        
        const profiles = profilesResponse.data || [];
        const adminUsers = adminUsersResponse.data || [];
        
        // Create a map for faster lookup of admin roles
        const adminMap = adminUsers.reduce((acc, admin) => {
          acc[admin.user_id] = admin.role;
          return acc;
        }, {});

        // Merge the data manually
        return profiles.map(user => ({
          ...user,
          role: adminMap[user.user_id] || user.role || 'user',
          status: 'active' // Mock status
        }));
      } catch (error) {
        console.error("Error fetching users:", error);
        throw error;
      }
    });
  },

  async updateUserRole(userId, role) {
    return withRetry(async () => {
      try {
        // Check if entry exists in admin_users
        const { data: existing } = await supabase.from('admin_users').select('id').eq('user_id', userId).single();
        
        if (existing) {
          return await supabase.from('admin_users').update({ role }).eq('user_id', userId);
        } else {
          return await supabase.from('admin_users').insert([{ user_id: userId, role }]);
        }
      } catch (err) {
        console.error('Erro ao atualizar role do usuário:', err);
        throw err;
      }
    });
  },

  // --- Settings ---
  async getSettings() {
    return withRetry(async () => {
      try {
        const { data, error } = await supabase.from('admin_settings').select('*');
        if (error) throw error;
        
        // Transform array [{key, value}] to object {key: value}
        return (data || []).reduce((acc, item) => ({ ...acc, [item.key]: item.value }), {});
      } catch (err) {
        console.error('Erro ao buscar configurações:', err);
        throw err;
      }
    });
  },

  async saveSettings(key, value) {
    return withRetry(async () => {
      try {
        const { error } = await supabase.from('admin_settings').upsert({ key, value, updated_at: new Date() }, { onConflict: 'key' });
        if (error) throw error;
      } catch (err) {
        console.error('Erro ao salvar configurações:', err);
        throw err;
      }
    });
  },

  // --- Pipedrive ---
  async getPipedriveConfig() {
    return withRetry(async () => {
      try {
        const { data, error } = await supabase.from('integracao_pipedrive').select('*').single();
        if (error && error.code !== 'PGRST116') throw error;
        return data;
      } catch (err) {
        console.error('Erro ao buscar config Pipedrive:', err);
        throw err;
      }
    });
  },

  async savePipedriveConfig(config) {
    return withRetry(async () => {
      try {
        const existing = await this.getPipedriveConfig();
        
        if (existing) {
          const { data, error } = await supabase.from('integracao_pipedrive').update(config).eq('id', existing.id).select().single();
          if (error) throw error;
          return data;
        } else {
          const { data, error } = await supabase.from('integracao_pipedrive').insert([config]).select().single();
          if (error) throw error;
          return data;
        }
      } catch (err) {
        console.error('Erro ao salvar config Pipedrive:', err);
        throw err;
      }
    });
  },

  async syncPipedrive() {
    await new Promise(r => setTimeout(r, 2000));
    
    const config = await this.getPipedriveConfig();
    if (!config) throw new Error("Configuração não encontrada");

    await supabase.from('historico_sincronizacoes').insert([{
      integracao_id: config.id,
      tipo: 'manual',
      status: 'sucesso',
      registros_sincronizados: Math.floor(Math.random() * 10) + 1,
      detalhes: { message: "Sincronização simulada com sucesso" }
    }]);

    await supabase.from('integracao_pipedrive').update({
      ultima_sincronizacao: new Date().toISOString(),
      total_sincronizacoes: (config.total_sincronizacoes || 0) + 1
    }).eq('id', config.id);

    return true;
  }
};