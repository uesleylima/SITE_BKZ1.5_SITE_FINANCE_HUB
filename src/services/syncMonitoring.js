import { supabase } from '@/lib/customSupabaseClient';

/**
 * Monitors synchronization status and logs events
 */
export const syncMonitoring = {
  async logSync(context) {
    const { type, status, recordsCount, details } = context;
    
    try {
      // Get the integration ID and current count first
      const { data: config } = await supabase
        .from('integracao_pipedrive')
        .select('id, total_sincronizacoes')
        .limit(1)
        .single();
      
      if (config?.id) {
        // Log history entry
        await supabase.from('historico_sincronizacoes').insert([{
          integracao_id: config.id,
          tipo: type || 'manual',
          status: status || 'sucesso',
          registros_sincronizados: recordsCount || 0,
          detalhes: details || {},
          data_sincronizacao: new Date().toISOString()
        }]);

        // Update stats on main table manually (replacing RPC call)
        if (status === 'sucesso') {
             const newTotal = (config.total_sincronizacoes || 0) + 1;
             
             await supabase
               .from('integracao_pipedrive')
               .update({ 
                 total_sincronizacoes: newTotal,
                 ultima_sincronizacao: new Date().toISOString()
               })
               .eq('id', config.id);
        }
      }
    } catch (e) {
      console.error("Monitoring Log Failed", e);
    }
  },

  async getMetrics() {
    const { data } = await supabase.from('historico_sincronizacoes')
      .select('*')
      .order('data_sincronizacao', { ascending: false })
      .limit(100);

    const total = data?.length || 0;
    const errors = data?.filter(d => d.status === 'erro').length || 0;
    const success = total - errors;
    
    return {
      total,
      success,
      errors,
      successRate: total ? Math.round((success / total) * 100) : 0,
      lastSync: data?.[0]?.data_sincronizacao
    };
  },

  async getRecentErrors() {
    const { data } = await supabase.from('historico_sincronizacoes')
      .select('*')
      .eq('status', 'erro')
      .order('data_sincronizacao', { ascending: false })
      .limit(10);
    return data || [];
  }
};