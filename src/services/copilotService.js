import { supabase } from '@/lib/customSupabaseClient';
import { normalizationService } from './normalizationService';

class CopilotService {
  async getDiscoveries() {
    try {
      console.log('[Service] Fetching all discoveries...');
      
      const { data, error } = await supabase
        .from('copilot_discoveries')
        .select(`
          *,
          copilot_extractions(*)
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[Service] Error fetching discoveries:', error);
        throw new Error(`Erro ao buscar descobertas: ${error.message}`);
      }

      console.log('[Service] Discoveries fetched:', data?.length || 0);
      return data || [];
    } catch (error) {
      console.error('[Service] getDiscoveries error:', error);
      throw error;
    }
  }

  async getDiscoveryStats() {
    try {
      const { data: allData, error } = await supabase
        .from('copilot_discoveries')
        .select('id, status');

      if (error) throw error;

      const discovered = allData?.filter(d => d.status === 'discovered' || d.status === 'pending').length || 0;
      const extracted = allData?.filter(d => d.status === 'extracted').length || 0;
      const normalized = allData?.filter(d => d.status === 'normalized').length || 0;
      const published = allData?.filter(d => d.status === 'published').length || 0;
      const total = allData?.length || 0;

      return { discovered, extracted, normalized, published, total };
    } catch (error) {
      console.error('[Service] getDiscoveryStats error:', error);
      return { discovered: 0, extracted: 0, normalized: 0, published: 0, total: 0 };
    }
  }

  async runDiscovery(source = 'all') {
    try {
      console.log(`[Service] Running discovery for source: ${source}`);

      const { data, error } = await supabase.functions.invoke('copilot-discovery', {
        body: { action: 'discover', source }
      });

      if (error) throw new Error(`Erro na descoberta: ${error.message}`);

      return data;
    } catch (error) {
      console.error('[Service] runDiscovery error:', error);
      throw error;
    }
  }

  async runExtraction(discoveryId) {
    try {
      if (!discoveryId) throw new Error('ID da descoberta é obrigatório.');

      console.log('[Service] Running extraction for:', discoveryId);

      const { data, error: functionError } = await supabase.functions.invoke('copilot-extraction', {
        body: { 
          discoveryId: discoveryId,
          discovery_id: discoveryId,
          id: discoveryId
        }
      });

      if (functionError) {
        console.error('[Service] Edge Function error:', functionError);
        throw new Error(`Erro na extração: ${functionError.message}`);
      }

      console.log('[Service] Extraction result:', data);

      // Force update status locally to ensure UI updates even if edge function delay
      const { error: updateError } = await supabase
        .from('copilot_discoveries')
        .update({
          status: 'extracted',
          updated_at: new Date().toISOString()
        })
        .eq('id', discoveryId);

      if (updateError) {
        console.error('[Service] Update error:', updateError);
        throw updateError;
      }

      // AUTO-NORMALIZE after extraction
      console.log('[Service] Starting auto-normalization...');
      try {
        const normalizationResult = await normalizationService.normalizeDiscovery(discoveryId);
        console.log('[Service] Auto-normalization completed:', normalizationResult);
      } catch (normError) {
        console.error('[Service] Auto-normalization error (non-blocking):', normError);
        // Don't throw - normalization is optional, item stays in 'extracted'
      }

      return data;
    } catch (error) {
      console.error('[Service] runExtraction error:', error);
      throw error;
    }
  }

  async publishDiscovery(discoveryId) {
    try {
      console.log('[Service] Publishing discovery:', discoveryId);

      // 1. Fetch Discovery with Extraction
      const { data: discovery, error: fetchError } = await supabase
        .from('copilot_discoveries')
        .select(`*, copilot_extractions(*)`)
        .eq('id', discoveryId)
        .single();

      if (fetchError) throw new Error(`Erro ao buscar descoberta: ${fetchError.message}`);

      // 2. Resolve Extraction Data (Handle Array vs Object)
      let extraction = null;
      if (Array.isArray(discovery.copilot_extractions) && discovery.copilot_extractions.length > 0) {
          extraction = discovery.copilot_extractions[0];
      } else if (discovery.copilot_extractions && !Array.isArray(discovery.copilot_extractions)) {
          extraction = discovery.copilot_extractions;
      }
      
      // Data might be normalized data OR nested extracted_data OR basic extraction object
      // Prioritize normalized_data if available
      const normData = extraction?.normalized_data;
      const exData = extraction?.extracted_data || extraction;
      
      // Combine them, preferring normalized
      const finalData = { ...exData, ...normData };

      if (!exData && !normData) {
        throw new Error('Nenhum dado de extração encontrado. Execute a extração primeiro.');
      }

      console.log('[Service] Preparing opportunity data from:', finalData);

      // 3. Map to Opportunities Schema
      const opportunity = {
        // REQUIRED FIELDS (NOT NULL in DB)
        title: finalData.company_name || discovery.report_title || 'Nova Oportunidade',
        type: finalData.recommendation || 'Neutro',
        
        // Standard Fields
        ticker: finalData.ticker || discovery.ticker || 'UNKNOWN',
        name: finalData.company_name || discovery.company || discovery.report_title,
        house: discovery.source || discovery.house || 'CoPilot',
        asset_class: finalData.asset_class || 'Ações',
        sector: finalData.sector || 'Geral',
        
        // Numeric Levels (Modern Schema)
        current_price: parseFloat(finalData.current_price || 0),
        entry_level: parseFloat(finalData.entry_price || 0),
        target_level: parseFloat(finalData.price_target || finalData.target_price || 0),
        stop_loss_level: parseFloat(finalData.stop_loss_level || finalData.stop_loss || 0),
        expected_return: parseFloat(finalData.expected_return || 0),
        risk: parseFloat(finalData.risk || 50),
        liquidity: parseFloat(finalData.liquidity || 50),
        
        // Text Fields (Legacy Schema)
        entry_price: String(finalData.entry_price || 0),
        target_price: String(finalData.price_target || finalData.target_price || 0),
        stop_loss: String(finalData.stop_loss_level || finalData.stop_loss || 0),
        
        // Analysis Text
        thesis_summary: finalData.thesis || finalData.thesis_summary || discovery.report_title,
        thesis_category: finalData.thesis_category || 'Análise',
        conviction_level: finalData.conviction_level || 'Média',
        
        // Metadata
        source_house: discovery.source || discovery.house,
        report_date: discovery.report_date || new Date().toISOString(),
        report_url: discovery.report_url,
        is_active: true,
        is_featured: false,
        status: 'active',
        tags: extraction.tags || ['CoPilot', discovery.source || 'AI'],
        copilot_source: discoveryId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        
        // Default Counters
        consensus_buy_count: finalData.consensus_buy || 0,
        consensus_neutral_count: finalData.consensus_neutral || 0,
        consensus_sell_count: finalData.consensus_sell || 0
      };

      console.log('[Service] Opportunity Payload:', opportunity);

      // 4. Insert into Opportunities
      const { data: inserted, error: insertError } = await supabase
        .from('opportunities')
        .insert([opportunity])
        .select()
        .single();

      if (insertError) {
        console.error('[Service] Insert Error:', insertError);
        throw new Error(`Erro ao inserir oportunidade: ${insertError.message}`);
      }

      console.log('[Service] Opportunity inserted successfully:', inserted.id);

      // 5. Update Discovery Status
      const { error: updateError } = await supabase
        .from('copilot_discoveries')
        .update({
          status: 'published',
          updated_at: new Date().toISOString()
        })
        .eq('id', discoveryId);

      if (updateError) throw new Error(`Erro ao atualizar status: ${updateError.message}`);

      return inserted;
    } catch (error) {
      console.error('[Service] publishDiscovery error:', error);
      throw error;
    }
  }

  async deleteDiscovery(discoveryId) {
    try {
      // Delete extractions first
      await supabase.from('copilot_extractions').delete().eq('discovery_id', discoveryId);
      // Delete discovery
      const { error } = await supabase.from('copilot_discoveries').delete().eq('id', discoveryId);
      if (error) throw error;
      return true;
    } catch (error) {
      console.error('[Service] deleteDiscovery error:', error);
      throw error;
    }
  }
}

export const copilotService = new CopilotService();