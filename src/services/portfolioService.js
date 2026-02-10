import { supabase, STORAGE_BUCKETS } from '@/config/supabase';

/**
 * Service to handle portfolio file parsing, data processing, and database interactions.
 */
export const portfolioService = {
  
  /**
   * Uploads a file to Supabase storage
   */
  async uploadPortfolioFile(file, userId) {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}/${Date.now()}.${fileExt}`;
      
      // Use configured bucket name
      const BUCKET_NAME = STORAGE_BUCKETS.PORTFOLIOS;

      const { data, error } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(fileName, file);

      if (error) {
        console.error(`Error uploading to bucket '${BUCKET_NAME}':`, error);
        throw new Error(`Upload failed: ${error.message}`);
      }
      
      const { data: { publicUrl } } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(fileName);
        
      return publicUrl;
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  },

  /**
   * Simulated parsing of portfolio files (PDF, Excel, CSV)
   * In a real implementation, this would use pdf-parse, xlsx, or papaparse
   */
  async parsePortfolioFile(file) {
    console.log(`Parsing file: ${file.name}`);
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Simulated extraction result based on random factors for demo
    // Real implementation would extract actual text/rows here
    const mockTotal = 150000 + Math.random() * 500000;
    
    return {
      valor_total: mockTotal,
      rentabilidade_acumulada: 12.5 + (Math.random() * 10 - 5),
      rentabilidade_anualizada: 110 + (Math.random() * 20 - 10), // % of CDI
      distribuicao: {
        'Renda Fixa': 45,
        'Renda Variável': 30,
        'Previdência': 15,
        'Fundos': 10,
        'Outros': 0
      },
      assets: [
        { name: 'Tesouro IPCA+ 2035', type: 'Renda Fixa', value: mockTotal * 0.25, pct: 25 },
        { name: 'CDB Banco Master', type: 'Renda Fixa', value: mockTotal * 0.20, pct: 20 },
        { name: 'IVVB11', type: 'Renda Variável', value: mockTotal * 0.15, pct: 15 },
        { name: 'VALE3', type: 'Renda Variável', value: mockTotal * 0.15, pct: 15 },
        { name: 'Alaska Black FIC FIA', type: 'Fundos', value: mockTotal * 0.10, pct: 10 },
        { name: 'VGBL Icatu', type: 'Previdência', value: mockTotal * 0.15, pct: 15 }
      ]
    };
  },

  /**
   * Save portfolio data to database
   */
  async savePortfolio(userId, portfolioData) {
    try {
      const { data, error } = await supabase
        .from('portfolio_usuario')
        .upsert({
          user_id: userId,
          ...portfolioData,
          updated_at: new Date()
        }, { onConflict: 'user_id' })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error saving portfolio:', error);
      throw error;
    }
  },

  /**
   * Fetch user's portfolio
   */
  async getPortfolio(userId) {
    try {
      const { data, error } = await supabase
        .from('portfolio_usuario')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching portfolio:', error);
      throw error;
    }
  },

  /**
   * Generate intelligent suggestions based on portfolio and READ-ONLY avatar data
   */
  generateSuggestions(portfolio, avatar) {
    const suggestions = [];
    const dist = portfolio.distribuicao || {};
    
    // Default safe profile if avatar is missing
    const profile = avatar?.classificacao || 'Moderado';
    
    // 1. Risk Alignment Suggestion
    if (profile === 'Conservador' && (dist['Renda Variável'] || 0) > 20) {
      suggestions.push({
        type: 'warning',
        title: 'Exposição ao Risco Elevada',
        description: `Seu perfil é ${profile}, mas você tem mais de 20% em Renda Variável. Considere realizar lucros e migrar para Renda Fixa.`,
        action: 'Rebalancear Carteira'
      });
    } else if (profile === 'Agressivo' && (dist['Renda Fixa'] || 0) > 50) {
      suggestions.push({
        type: 'opportunity',
        title: 'Potencial de Retorno Subutilizado',
        description: `Como investidor ${profile}, você poderia buscar maiores retornos diminuindo a posição em Renda Fixa.`,
        action: 'Ver Oportunidades de Ações'
      });
    }

    // 2. Diversification Suggestion
    if ((dist['Previdência'] || 0) === 0) {
      suggestions.push({
        type: 'info',
        title: 'Benefício Fiscal em Aberto',
        description: 'Você ainda não possui Previdência Privada. Para objetivos de longo prazo, um PGBL pode abater até 12% da sua renda bruta no IR.',
        action: 'Simular Previdência'
      });
    }

    // 3. Goal Alignment (using Avatar read-only data)
    if (avatar?.recomendacao_longo_prazo) {
      suggestions.push({
        type: 'strategy',
        title: 'Alinhamento com Longo Prazo',
        description: `Seu foco de longo prazo é "${avatar.recomendacao_longo_prazo}". Certifique-se que seus ativos de Renda Fixa tenham vencimentos compatíveis (ex: IPCA+).`,
        action: 'Verificar Vencimentos'
      });
    }

    // 4. Fallback/Generic Suggestion
    if (suggestions.length === 0) {
      suggestions.push({
        type: 'success',
        title: 'Carteira Bem Equilibrada',
        description: 'Sua alocação atual está coerente com seu perfil de investidor. Mantenha os aportes regulares.',
        action: 'Ver Novos Aportes'
      });
    }

    return suggestions;
  }
};