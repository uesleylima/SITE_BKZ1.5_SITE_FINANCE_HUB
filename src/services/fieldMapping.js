import { supabase } from '@/lib/customSupabaseClient';

/**
 * Handles mapping between Local Schema (Jornadas) and Pipedrive Schema
 */
export const fieldMappingService = {
  defaultMapping: {
    // Local Field -> Pipedrive Field
    'cliente_nome': 'person.name',
    'cliente_email': 'person.email',
    'cliente_telefone': 'person.phone',
    'status': 'deal.status',
    'fase_atual': 'deal.stage_id',
    'progresso': 'deal.value' // Example mapping
  },

  async getMapping() {
    const { data } = await supabase
      .from('integracao_pipedrive')
      .select('mapeamento_campos')
      .single();
    
    return data?.mapeamento_campos || this.defaultMapping;
  },

  async saveMapping(newMapping) {
    const { error } = await supabase
      .from('integracao_pipedrive')
      .update({ mapeamento_campos: newMapping })
      // Assuming single tenant/row for now, or filter by specific ID
      .eq('id', (await this._getConfigId()));
    
    if (error) throw error;
  },

  async transformJornadaToPipedrive(jornadaData, mapping = null) {
    const map = mapping || await this.getMapping();
    const result = {
      person: {},
      deal: {},
      organization: {}
    };

    Object.entries(map).forEach(([localKey, remoteKey]) => {
      const value = this._getValueByPath(jornadaData, localKey);
      if (value !== undefined) {
        const [entity, field] = remoteKey.split('.');
        if (result[entity]) {
          result[entity][field] = value;
        }
      }
    });

    return result;
  },

  async _getConfigId() {
    const { data } = await supabase.from('integracao_pipedrive').select('id').limit(1).single();
    return data?.id;
  },

  _getValueByPath(obj, path) {
    return path.split('.').reduce((o, i) => (o ? o[i] : undefined), obj);
  }
};