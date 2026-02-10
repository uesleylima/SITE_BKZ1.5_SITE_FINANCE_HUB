import { supabase } from '@/lib/customSupabaseClient';

class ValidadorService {
  /**
   * Get all investment products
   */
  async getAllProducts() {
    try {
      console.log('[Validador] Fetching all products...');
      
      const { data, error } = await supabase
        .from('investment_products')
        .select('*')
        .order('level')
        .order('name');

      if (error) throw error;

      console.log('[Validador] Products:', data);
      return data || [];
    } catch (error) {
      console.error('[Validador] Error fetching products:', error);
      return [];
    }
  }

  /**
   * Get products by level
   */
  async getProductsByLevel(level) {
    try {
      const { data, error } = await supabase
        .from('investment_products')
        .select('*')
        .eq('level', level)
        .order('name');

      if (error) throw error;

      return data || [];
    } catch (error) {
      console.error('[Validador] Error fetching products by level:', error);
      return [];
    }
  }

  /**
   * Create a new validation
   */
  async createValidation(userId, validationData) {
    try {
      console.log('[Validador] Creating validation...');
      
      const { data, error } = await supabase
        .from('user_validations')
        .insert([{
          user_id: userId,
          product_name: validationData.productName,
          offered_by: validationData.offeredBy,
          promised_return: validationData.promisedReturn,
          term_months: validationData.termMonths,
          minimum_value: validationData.minimumValue,
          user_question: validationData.userQuestion,
          documents_uploaded: validationData.documents || [],
          analysis_result: this.analyzeProduct(validationData),
          risk_score: this.calculateRiskScore(validationData),
          classification_level: this.classifyProduct(validationData),
          status: 'analyzed'
        }])
        .select()
        .single();

      if (error) throw error;

      console.log('[Validador] Validation created:', data);
      return data;
    } catch (error) {
      console.error('[Validador] Error creating validation:', error);
      throw error;
    }
  }

  /**
   * Get user validations
   */
  async getUserValidations(userId) {
    try {
      const { data, error } = await supabase
        .from('user_validations')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      return data || [];
    } catch (error) {
      console.error('[Validador] Error fetching validations:', error);
      return [];
    }
  }

  /**
   * Analyze product based on data
   */
  analyzeProduct(data) {
    const analysis = {
      positivePoints: [],
      attentionPoints: [],
      recommendations: [],
      redFlags: []
    };

    // Check return promise
    if (data.promisedReturn > 24) {
      analysis.redFlags.push('Retorno prometido muito alto (> 2% a.m.)');
      analysis.attentionPoints.push('Retorno prometido acima do esperado para o mercado');
    }

    if (data.promisedReturn > 36) {
      analysis.redFlags.push('Retorno prometido extremamente alto (> 3% a.m.)');
    }

    // Check documentation
    if (!data.documents || data.documents.length === 0) {
      analysis.attentionPoints.push('Nenhum documento foi enviado para análise');
    }

    // Check offered by
    if (data.offeredBy && data.offeredBy.toLowerCase().includes('pessoa')) {
      analysis.attentionPoints.push('Investimento oferecido por pessoa física (maior risco)');
    }

    // Positive points
    if (data.promisedReturn <= 12) {
      analysis.positivePoints.push('Retorno prometido realista');
    }

    if (data.termMonths >= 12) {
      analysis.positivePoints.push('Prazo longo (melhor para investimento)');
    }

    analysis.recommendations.push('Verifique a documentação completa');
    analysis.recommendations.push('Confirme a regulação da instituição');
    analysis.recommendations.push('Compare com alternativas de mesmo risco');

    return analysis;
  }

  /**
   * Calculate risk score (0-10)
   */
  calculateRiskScore(data) {
    let score = 0;

    // Base on promised return
    if (data.promisedReturn <= 6) score = 1;
    else if (data.promisedReturn <= 10) score = 2;
    else if (data.promisedReturn <= 15) score = 3;
    else if (data.promisedReturn <= 20) score = 5;
    else if (data.promisedReturn <= 30) score = 7;
    else score = 9;

    // Adjust based on offered by
    if (data.offeredBy && data.offeredBy.toLowerCase().includes('pessoa')) {
      score += 2;
    }

    // Adjust based on documentation
    if (!data.documents || data.documents.length === 0) {
      score += 1;
    }

    // Cap at 10
    return Math.min(score, 10);
  }

  /**
   * Classify product level (1-5)
   */
  classifyProduct(data) {
    const score = this.calculateRiskScore(data);

    if (score <= 2) return 1; // Máxima segurança
    if (score <= 3) return 2; // Crédito bancário
    if (score <= 4) return 3; // Fundos
    if (score <= 7) return 4; // Menos conservador
    return 5; // Risco crítico
  }

  /**
   * Get FAQ items
   */
  async getFAQ() {
    try {
      const { data, error } = await supabase
        .from('faq_items')
        .select('*')
        .eq('is_active', true)
        .order('order_index');

      if (error) throw error;

      return data || [];
    } catch (error) {
      console.error('[Validador] Error fetching FAQ:', error);
      return [];
    }
  }

  /**
   * Get glossary terms
   */
  async getGlossary() {
    try {
      const { data, error } = await supabase
        .from('glossary_terms')
        .select('*')
        .eq('is_active', true)
        .order('term');

      if (error) throw error;

      return data || [];
    } catch (error) {
      console.error('[Validador] Error fetching glossary:', error);
      return [];
    }
  }

  /**
   * Get educational content
   */
  async getEducationalContent(category) {
    try {
      const query = supabase
        .from('educational_content')
        .select('*')
        .eq('is_active', true);

      if (category) {
        query.eq('category', category);
      }

      const { data, error } = await query.order('order_index');

      if (error) throw error;

      return data || [];
    } catch (error) {
      console.error('[Validador] Error fetching educational content:', error);
      return [];
    }
  }

  /**
   * Get level info
   */
  getLevelInfo(level) {
    const levels = {
      1: {
        name: 'Máxima Segurança',
        color: 'green',
        icon: '🟢',
        description: 'Produtos com risco mínimo, emitidos pelo governo'
      },
      2: {
        name: 'Crédito Bancário',
        color: 'yellow',
        icon: '🟡',
        description: 'Produtos bancários com garantia FGC'
      },
      3: {
        name: 'Fundos',
        color: 'yellow',
        icon: '🟡',
        description: 'Fundos de investimento com diferentes riscos'
      },
      4: {
        name: 'Menos Conservador',
        color: 'orange',
        icon: '🟠',
        description: 'Produtos com risco elevado mas legítimos'
      },
      5: {
        name: 'Risco Crítico',
        color: 'red',
        icon: '🔴',
        description: 'Produtos com risco extremo ou irregulares'
      }
    };

    return levels[level] || {};
  }

  /**
   * Get risk color
   */
  getRiskColor(score) {
    if (score <= 2) return 'green';
    if (score <= 3) return 'yellow';
    if (score <= 4) return 'yellow';
    if (score <= 7) return 'orange';
    return 'red';
  }

  /**
   * Get risk label
   */
  getRiskLabel(score) {
    if (score <= 2) return 'Muito Seguro';
    if (score <= 3) return 'Seguro';
    if (score <= 4) return 'Seguro';
    if (score <= 5) return 'Médio';
    if (score <= 7) return 'Médio-Alto';
    if (score <= 9) return 'Muito Alto';
    return 'Crítico';
  }
}

export const validadorService = new ValidadorService();