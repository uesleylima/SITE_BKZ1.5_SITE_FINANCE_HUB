import { supabase } from '@/lib/customSupabaseClient';
import { pipedriveAPI } from './pipedriveAPI';

export const pipedriveConfigService = {
  async getConfig() {
    try {
      const { data, error } = await supabase
        .from('integracao_pipedrive')
        .select('*')
        .limit(1)
        .maybeSingle(); // Use maybeSingle to avoid PGRST116 error on empty table
      
      if (error) throw error;
      return data || {};
    } catch (error) {
      console.error("Error fetching Pipedrive config:", error);
      return {};
    }
  },

  async saveApiKey(apiKey) {
    // Check if a config already exists
    const current = await this.getConfig();

    const payload = {
      api_key: apiKey,
      status: 'configurando', // Set to 'conectado' only after tests pass
      updated_at: new Date()
    };

    let result;
    if (current?.id) {
      const { data, error } = await supabase
        .from('integracao_pipedrive')
        .update(payload)
        .eq('id', current.id)
        .select()
        .single();
        
      if (error) throw error;
      result = data;
    } else {
      const { data, error } = await supabase
        .from('integracao_pipedrive')
        .insert([payload])
        .select()
        .single();
        
      if (error) throw error;
      result = data;
    }
    
    return result;
  },

  async saveWebhookConfig(webhookUrl, events) {
    const config = await this.getConfig();
    if (!config?.id) throw new Error("Configuração não iniciada. Salve a API Key primeiro.");

    const { error } = await supabase.from('integracao_pipedrive').update({
      webhooks: { url: webhookUrl, events },
      updated_at: new Date()
    }).eq('id', config.id);

    if (error) throw error;
  },

  async saveMapping(mapping) {
    const config = await this.getConfig();
    if (!config?.id) throw new Error("Configuração não iniciada");

    const { error } = await supabase.from('integracao_pipedrive').update({
      mapeamento_campos: mapping,
      updated_at: new Date()
    }).eq('id', config.id);

    if (error) throw error;
  },

  async saveSyncConfig(syncConfig) {
    const config = await this.getConfig();
    if (!config?.id) throw new Error("Configuração não iniciada");

    const { error } = await supabase.from('integracao_pipedrive').update({
      sync_config: syncConfig,
      status: 'conectado', // Finalize setup
      updated_at: new Date()
    }).eq('id', config.id);

    if (error) throw error;
  },

  async createPipedriveWebhook(apiKey, webhookUrl) {
    try {
        // We use the proxy to create the webhook on Pipedrive side
        // The 'data' param in _request will be the body
        const response = await pipedriveAPI._request('/webhooks', 'POST', {
            subscription_url: webhookUrl,
            event_action: '*',
            event_object: '*'
        });
        return response;
    } catch (e) {
        console.error("Failed to auto-create webhook", e);
        throw e;
    }
  },

  async runAutomatedDiagnostics(token) {
    try {
        const tests = ['connection', 'permissions', 'deals'];
        const results = {};
        
        for (const test of tests) {
             const { data, error } = await supabase.functions.invoke('pipedrive-test-proxy', {
                body: { token, testType: test }
            });
            results[test] = !error && data?.success;
        }
        return results;
    } catch (e) {
        console.error("Diagnostics failed", e);
        return null;
    }
  }
};