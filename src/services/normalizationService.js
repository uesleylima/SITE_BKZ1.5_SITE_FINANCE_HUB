import { supabase } from '@/lib/customSupabaseClient';
import { validationService } from './validationService';

class NormalizationService {
  /**
   * Normalize a discovery after extraction
   * Converts extracted data to BKZ format
   */
  async normalizeDiscovery(discoveryId) {
    try {
      console.log('[Normalization] Starting normalization for:', discoveryId);

      // Get discovery with extraction
      const { data: discovery, error: fetchError } = await supabase
        .from('copilot_discoveries')
        .select(`
          *,
          copilot_extractions(*)
        `)
        .eq('id', discoveryId)
        .single();

      if (fetchError) {
        throw new Error(`Erro ao buscar descoberta: ${fetchError.message}`);
      }

      // Resolve extraction data (handle array or object)
      let extraction = null;
      if (Array.isArray(discovery.copilot_extractions) && discovery.copilot_extractions.length > 0) {
          extraction = discovery.copilot_extractions[0];
      } else if (discovery.copilot_extractions && !Array.isArray(discovery.copilot_extractions)) {
          extraction = discovery.copilot_extractions;
      }

      if (!extraction) {
        throw new Error('Nenhum dado de extração encontrado');
      }

      console.log('[Normalization] Extraction data found:', extraction.id);

      // The extracted data might be in 'extracted_data' column or directly on the object depending on how it was saved
      const rawData = extraction.extracted_data || extraction;

      // Normalize data
      const normalized = this.normalizeData(rawData, discovery);
      console.log('[Normalization] Normalized data generated');

      // Calculate BKZ Score
      const bkzScore = this.calculateBKZScore(normalized);
      console.log('[Normalization] BKZ Score:', bkzScore);

      // Determine compatibility
      const compatibility = this.determineCompatibility(normalized, bkzScore);
      console.log('[Normalization] Compatibility determined');

      // Generate tags
      const tags = this.generateTags(normalized, discovery);
      console.log('[Normalization] Tags generated');

      // Update extraction with normalized data
      const { error: updateError } = await supabase
        .from('copilot_extractions')
        .update({
          normalized_data: normalized,
          bkz_score: bkzScore,
          compatibility: compatibility,
          tags: tags,
          normalized_at: new Date().toISOString()
        })
        .eq('id', extraction.id);

      if (updateError) {
        throw new Error(`Erro ao atualizar extração: ${updateError.message}`);
      }

      // Update discovery status to normalized initially
      const { error: statusError } = await supabase
        .from('copilot_discoveries')
        .update({
          status: 'normalized',
          updated_at: new Date().toISOString()
        })
        .eq('id', discoveryId);

      if (statusError) {
        throw new Error(`Erro ao atualizar status: ${statusError.message}`);
      }

      console.log('[Normalization] Normalization completed successfully');

      // AUTO-VALIDATE after normalization
      console.log('[Normalization] Starting auto-validation...');
      try {
        const validationResult = await validationService.validateDiscovery(discoveryId);
        console.log('[Normalization] Auto-validation completed:', validationResult);
      } catch (valError) {
        console.error('[Normalization] Auto-validation error (non-blocking):', valError);
        // Don't throw - validation is optional for the normalization step itself to succeed
      }

      return {
        normalized,
        bkzScore,
        compatibility,
        tags
      };
    } catch (error) {
      console.error('[Normalization] Error:', error);
      throw error;
    }
  }

  /**
   * Normalize extraction data to standard format
   */
  normalizeData(extraction, discovery) {
    return {
      // Basic Info
      ticker: this.normalizeTicker(extraction.ticker),
      company_name: this.normalizeString(extraction.company_name),
      house: this.normalizeString(discovery.house || discovery.source),
      
      // Classification
      asset_class: this.normalizeAssetClass(extraction.asset_class),
      sector: this.normalizeSector(extraction.sector),
      subsector: this.normalizeString(extraction.subsector),
      
      // Recommendation
      recommendation: this.normalizeRecommendation(extraction.recommendation),
      conviction_level: this.normalizeConvictionLevel(extraction.conviction_level),
      
      // Prices
      current_price: this.normalizePrice(extraction.current_price),
      entry_price: this.normalizePrice(extraction.entry_price),
      price_target: this.normalizePrice(extraction.price_target || extraction.target_price),
      stop_loss_level: this.normalizePrice(extraction.stop_loss_level || extraction.stop_loss),
      invalidation_level: this.normalizePrice(extraction.invalidation_level),
      
      // Returns & Risk
      expected_return: this.normalizePercentage(extraction.expected_return),
      risk: this.normalizePercentage(extraction.risk),
      liquidity: this.normalizePercentage(extraction.liquidity),
      
      // Thesis
      thesis: this.normalizeString(extraction.thesis || extraction.thesis_summary),
      thesis_category: this.normalizeThesisCategory(extraction.thesis_category),
      risks: this.normalizeArray(extraction.risks),
      catalysts: this.normalizeArray(extraction.catalysts),
      evidence: this.normalizeArray(extraction.evidence),
      
      // Consensus
      consensus_buy: this.normalizeInteger(extraction.consensus_buy),
      consensus_sell: this.normalizeInteger(extraction.consensus_sell),
      consensus_neutral: this.normalizeInteger(extraction.consensus_neutral),
      
      // Dates
      catalyst_date: this.normalizeDate(extraction.catalyst_date),
      catalyst_description: this.normalizeString(extraction.catalyst_description),
      report_date: this.normalizeDate(discovery.report_date),
      
      // Source
      report_url: this.normalizeUrl(extraction.report_url || discovery.report_url),
      extraction_confidence: this.normalizePercentage(extraction.extraction_confidence || extraction.confidence)
    };
  }

  /**
   * Calculate BKZ Score (0-10)
   * Based on multiple factors
   */
  calculateBKZScore(normalized) {
    let score = 5; // Base score

    // Conviction level (0-2 points)
    const convictionMap = {
      'Muito Alta': 2,
      'Alta': 1.5,
      'Média': 1,
      'Baixa': 0.5,
      'Muito Baixa': 0
    };
    score += convictionMap[normalized.conviction_level] || 0;

    // Expected return (0-2 points)
    if (normalized.expected_return >= 50) score += 2;
    else if (normalized.expected_return >= 30) score += 1.5;
    else if (normalized.expected_return >= 15) score += 1;
    else if (normalized.expected_return >= 5) score += 0.5;

    // Risk (0-1 point, inverse)
    if (normalized.risk <= 20) score += 1;
    else if (normalized.risk <= 40) score += 0.5;

    // Liquidity (0-1 point)
    if (normalized.liquidity >= 80) score += 1;
    else if (normalized.liquidity >= 60) score += 0.5;

    // Recommendation (0-1 point)
    if (normalized.recommendation === 'Compra') score += 1;
    else if (normalized.recommendation === 'Venda') score -= 0.5;

    // Extraction confidence (0-1 point)
    const confidence = normalized.extraction_confidence > 1 ? normalized.extraction_confidence / 100 : normalized.extraction_confidence;
    if (confidence >= 0.9) score += 1;
    else if (confidence >= 0.7) score += 0.5;

    // Consensus (0-1 point)
    const totalConsensus = normalized.consensus_buy + normalized.consensus_sell + normalized.consensus_neutral;
    if (totalConsensus > 0) {
      const buyPercentage = normalized.consensus_buy / totalConsensus;
      if (buyPercentage >= 0.7) score += 1;
      else if (buyPercentage >= 0.5) score += 0.5;
    }

    // Cap score between 0 and 10
    return Math.min(10, Math.max(0, Math.round(score * 10) / 10));
  }

  /**
   * Determine compatibility with BKZ strategy
   */
  determineCompatibility(normalized, bkzScore) {
    const compatibility = {
      score: bkzScore,
      level: this.getCompatibilityLevel(bkzScore),
      strategy: this.getCompatibleStrategies(normalized),
      reasons: this.getCompatibilityReasons(normalized, bkzScore),
      warnings: this.getCompatibilityWarnings(normalized)
    };

    return compatibility;
  }

  getCompatibilityLevel(score) {
    if (score >= 8) return 'Muito Alta';
    if (score >= 6.5) return 'Alta';
    if (score >= 5) return 'Moderada';
    if (score >= 3) return 'Baixa';
    return 'Muito Baixa';
  }

  getCompatibleStrategies(normalized) {
    const strategies = [];

    if (normalized.recommendation === 'Compra' && normalized.expected_return >= 15) {
      strategies.push('Crescimento');
    }

    if (normalized.liquidity >= 80) {
      strategies.push('Liquidez Alta');
    }

    if (normalized.risk <= 30) {
      strategies.push('Conservador');
    }

    if (normalized.risk >= 40 && normalized.expected_return >= 30) {
      strategies.push('Agressivo');
    }

    if (normalized.conviction_level === 'Muito Alta' || normalized.conviction_level === 'Alta') {
      strategies.push('Convicção Alta');
    }

    return strategies.length > 0 ? strategies : ['Análise'];
  }

  getCompatibilityReasons(normalized, score) {
    const reasons = [];

    if (normalized.conviction_level === 'Muito Alta' || normalized.conviction_level === 'Alta') {
      reasons.push('Convicção alta do analista');
    }

    if (normalized.expected_return >= 30) {
      reasons.push('Retorno esperado significativo');
    }

    if (normalized.liquidity >= 80) {
      reasons.push('Ativo com boa liquidez');
    }

    if (normalized.risk <= 30) {
      reasons.push('Risco controlado');
    }

    if (score >= 7) {
      reasons.push('Score BKZ elevado');
    }

    return reasons;
  }

  getCompatibilityWarnings(normalized) {
    const warnings = [];

    if (normalized.risk >= 60) {
      warnings.push('Risco elevado');
    }

    if (normalized.liquidity <= 40) {
      warnings.push('Liquidez baixa');
    }

    if (normalized.expected_return < 0) {
      warnings.push('Retorno esperado negativo');
    }

    if (normalized.conviction_level === 'Baixa' || normalized.conviction_level === 'Muito Baixa') {
      warnings.push('Convicção baixa do analista');
    }

    return warnings;
  }

  /**
   * Generate tags based on normalized data
   */
  generateTags(normalized, discovery) {
    const tags = [];

    // House tag
    if (discovery.house || discovery.source) tags.push(discovery.house || discovery.source);

    // Sector tag
    if (normalized.sector && normalized.sector !== 'Diversos') {
      tags.push(normalized.sector);
    }

    // Recommendation tag
    tags.push(`${normalized.recommendation}`);

    // Conviction tag
    if (normalized.conviction_level === 'Muito Alta' || normalized.conviction_level === 'Alta') {
      tags.push('Convicção Alta');
    }

    // Return tag
    if (normalized.expected_return >= 30) {
      tags.push('Alto Retorno');
    } else if (normalized.expected_return >= 15) {
      tags.push('Retorno Moderado');
    }

    // Risk tag
    if (normalized.risk <= 30) {
      tags.push('Baixo Risco');
    } else if (normalized.risk <= 50) {
      tags.push('Risco Moderado');
    } else {
      tags.push('Alto Risco');
    }

    // Liquidity tag
    if (normalized.liquidity >= 80) {
      tags.push('Liquidez Alta');
    }

    // Strategy tags
    if (normalized.recommendation === 'Compra' && normalized.expected_return >= 15) {
      tags.push('Crescimento');
    }

    // CoPilot tag
    tags.push('CoPilot');

    // Remove duplicates
    return [...new Set(tags)];
  }

  // Normalization helpers
  normalizeTicker(ticker) {
    return (ticker || '').toUpperCase().trim();
  }

  normalizeString(str) {
    return (str || '').trim();
  }

  normalizePrice(price) {
    if (typeof price === 'string') {
        // Remove currency symbols and normalize decimal separator
        price = price.replace('R$', '').replace('$', '').trim();
        if (price.includes(',') && price.includes('.')) {
             // Handle 1.000,00 format
             price = price.replace('.', '').replace(',', '.');
        } else if (price.includes(',')) {
             price = price.replace(',', '.');
        }
    }
    const num = parseFloat(price);
    return isNaN(num) ? 0 : Math.round(num * 100) / 100;
  }

  normalizePercentage(value) {
    const num = parseFloat(value);
    if (isNaN(num)) return 0;
    // If value is between 0-1, convert to percentage (e.g. 0.15 -> 15)
    // But be careful if it is 1 (100% or 1%). Usually < 1 means ratio.
    if (num > 0 && num <= 1) return Math.round(num * 100);
    // Otherwise assume it's already a percentage
    return Math.round(num);
  }

  normalizeInteger(value) {
    const num = parseInt(value);
    return isNaN(num) ? 0 : num;
  }

  normalizeDate(date) {
    if (!date) return null;
    const d = new Date(date);
    return isNaN(d.getTime()) ? null : d.toISOString();
  }

  normalizeUrl(url) {
    if (!url) return null;
    try {
      new URL(url);
      return url;
    } catch {
      return null;
    }
  }

  normalizeArray(arr) {
    if (!arr) return [];
    if (typeof arr === 'string') {
      return arr.split(',').map(item => item.trim()).filter(item => item);
    }
    if (Array.isArray(arr)) {
      return arr.map(item => this.normalizeString(item)).filter(item => item);
    }
    return [];
  }

  normalizeAssetClass(assetClass) {
    const map = {
      'ações': 'Ações',
      'acoes': 'Ações',
      'stocks': 'Ações',
      'renda fixa': 'Renda Fixa',
      'bonds': 'Renda Fixa',
      'fundos': 'Fundos',
      'funds': 'Fundos',
      'cripto': 'Criptomoedas',
      'crypto': 'Criptomoedas',
      'commodities': 'Commodities'
    };
    const normalized = (assetClass || '').toLowerCase().trim();
    return map[normalized] || 'Ações';
  }

  normalizeSector(sector) {
    const sectors = [
      'Energia',
      'Financeiro',
      'Saúde',
      'Tecnologia',
      'Consumo',
      'Utilidades',
      'Materiais',
      'Imóveis',
      'Comunicações',
      'Diversos'
    ];
    const normalized = (sector || '').trim();
    // Simple partial matching
    const match = sectors.find(s => normalized.includes(s));
    return match || normalized || 'Diversos';
  }

  normalizeRecommendation(rec) {
    const map = {
      'buy': 'Compra',
      'compra': 'Compra',
      'sell': 'Venda',
      'venda': 'Venda',
      'hold': 'Manutenção',
      'manutenção': 'Manutenção',
      'manutencao': 'Manutenção',
      'neutral': 'Neutro',
      'neutro': 'Neutro'
    };
    const normalized = (rec || '').toLowerCase().trim();
    return map[normalized] || 'Neutro';
  }

  normalizeConvictionLevel(level) {
    const levels = ['Muito Alta', 'Alta', 'Média', 'Baixa', 'Muito Baixa'];
    const normalized = (level || '').trim();
    return levels.includes(normalized) ? normalized : 'Média';
  }

  normalizeThesisCategory(category) {
    const categories = [
      'Análise Técnica',
      'Análise Fundamentalista',
      'Análise Macroeconômica',
      'Análise de Sentimento',
      'Análise de Eventos',
      'Análise Combinada'
    ];
    const normalized = (category || '').trim();
    return categories.includes(normalized) ? normalized : 'Análise Combinada';
  }
}

export const normalizationService = new NormalizationService();