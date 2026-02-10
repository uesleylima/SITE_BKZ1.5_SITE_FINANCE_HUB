import { errorHandler } from './errorHandler';
import { retryManager } from './retryManager';
import { supabase } from '@/lib/customSupabaseClient';

/**
 * Service to interact with Pipedrive API via Supabase Edge Functions (Proxy)
 * Direct browser calls to Pipedrive are blocked by CORS.
 */
class PipedriveAPI {
  constructor() {
    this.baseUrl = 'https://api.pipedrive.com/v1';
  }

  async _request(endpoint, method = 'GET', data = null) {
    // We don't retry 401 errors as they are permanent configuration issues
    try {
      // Fetch API Key from DB
      const { data: config } = await supabase
        .from('integracao_pipedrive')
        .select('api_key')
        .limit(1)
        .maybeSingle();
        
      const apiKey = config?.api_key;

      if (!apiKey) {
        // Fail silently or warn, but don't crash app if integration isn't set up
        console.warn("Pipedrive API Key not configured.");
        return null; 
      }

      // We invoke a Supabase Edge Function to act as a proxy
      const { data: responseData, error } = await supabase.functions.invoke('pipedrive-proxy', {
        body: { 
          endpoint, 
          method, 
          data,
          apiKey 
        }
      });

      if (error) {
        console.error("Edge Function Invocation Error:", error);
        throw error;
      }

      if (!responseData.success) {
        // Handle 401 specifically to avoid crashing the UI with alerts
        if (responseData.error && responseData.error.includes('401')) {
           console.error("Pipedrive Auth Error:", responseData.error);
           // Optionally update DB status to 'disconnected' here if needed
           return null; 
        }
        throw new Error(responseData.error || 'Pipedrive API Error');
      }

      return responseData.data;

    } catch (error) {
      // Log but don't re-throw if it's just a fetch error to prevent UI crashes
      console.error("Pipedrive Request Failed:", error.message);
      return null;
    }
  }

  // --- Deals ---
  async listDeals(filters = {}) {
    const query = new URLSearchParams(filters).toString();
    return this._request(`/deals?${query}`);
  }

  async getDeal(id) {
    return this._request(`/deals/${id}`);
  }

  async createDeal(dealData) {
    return this._request('/deals', 'POST', dealData);
  }

  async updateDeal(id, dealData) {
    return this._request(`/deals/${id}`, 'PUT', dealData);
  }

  async deleteDeal(id) {
    return this._request(`/deals/${id}`, 'DELETE');
  }

  // --- Persons ---
  async listPersons(filters = {}) {
    const query = new URLSearchParams(filters).toString();
    return this._request(`/persons?${query}`);
  }

  async createPerson(personData) {
    return this._request('/persons', 'POST', personData);
  }

  async updatePerson(id, personData) {
    return this._request(`/persons/${id}`, 'PUT', personData);
  }

  // --- Organizations ---
  async listOrganizations(filters = {}) {
    const query = new URLSearchParams(filters).toString();
    return this._request(`/organizations?${query}`);
  }

  // --- Activities ---
  async listActivities(filters = {}) {
    const query = new URLSearchParams(filters).toString();
    return this._request(`/activities?${query}`);
  }

  // --- Pipelines & Stages ---
  async listPipelines() {
    return this._request('/pipelines');
  }

  async listStages(pipelineId) {
    const url = pipelineId ? `/stages?pipeline_id=${pipelineId}` : '/stages';
    return this._request(url);
  }

  // --- Connection Test ---
  async testConnection() {
    try {
      const result = await this._request('/users/me');
      return !!result?.id;
    } catch (error) {
      if (error.message && error.message.includes("not configured")) {
        return false;
      }
      return false;
    }
  }
}

export const pipedriveAPI = new PipedriveAPI();