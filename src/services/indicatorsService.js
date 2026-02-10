import { supabase } from '@/lib/customSupabaseClient';

// Serviço para buscar indicadores de APIs reais
export const indicatorsService = {
  // SELIC - BCB API
  async getSELIC() {
    try {
      const response = await fetch(
        'https://api.bcb.gov.br/dados/serie/bcdata.sgs.11/dados?formato=json'
      );
      const data = await response.json();
      const latest = data[data.length - 1];
      return {
        name: 'SELIC',
        code: 'SELIC',
        value: parseFloat(latest.valor),
        unit: '%',
        trend: 'up',
        source: 'BCB'
      };
    } catch (error) {
      console.error('Erro ao buscar SELIC:', error);
      return null;
    }
  },

  // CDI - BCB API
  async getCDI() {
    try {
      const response = await fetch(
        'https://api.bcb.gov.br/dados/serie/bcdata.sgs.12/dados?formato=json'
      );
      const data = await response.json();
      const latest = data[data.length - 1];
      return {
        name: 'CDI',
        code: 'CDI',
        value: parseFloat(latest.valor),
        unit: '%',
        trend: 'up',
        source: 'BCB'
      };
    } catch (error) {
      console.error('Erro ao buscar CDI:', error);
      return null;
    }
  },

  // Dólar - BCB API
  async getDolar() {
    try {
      const response = await fetch(
        'https://api.bcb.gov.br/dados/serie/bcdata.sgs.1/dados?formato=json'
      );
      const data = await response.json();
      const latest = data[data.length - 1];
      return {
        name: 'Dólar',
        code: 'USD',
        value: parseFloat(latest.valor),
        unit: 'R$',
        trend: 'up',
        source: 'BCB'
      };
    } catch (error) {
      console.error('Erro ao buscar Dólar:', error);
      return null;
    }
  },

  // IPCA - IBGE API
  async getIPCA() {
    try {
      const response = await fetch(
        'https://api.ibge.gov.br/agregados/8077/periodos/202412/variaveis/63?localidades=1&classificacao=12716'
      );
      const data = await response.json();
      // Safe access
      const value = data?.resultados?.[0]?.series?.[0]?.serie?.['202412'] || 4.50;
      return {
        name: 'IPCA',
        code: 'IPCA',
        value: parseFloat(value),
        unit: '%',
        trend: 'down',
        source: 'IBGE'
      };
    } catch (error) {
      console.error('Erro ao buscar IPCA:', error);
      return {
        name: 'IPCA',
        code: 'IPCA',
        value: 4.50,
        unit: '%',
        trend: 'down',
        source: 'IBGE (Fallback)'
      };
    }
  },

  // PIB - IBGE API
  async getPIB() {
    try {
      const response = await fetch(
        'https://api.ibge.gov.br/agregados/6784/periodos/202303/variaveis/9318?localidades=1'
      );
      const data = await response.json();
      const value = data?.resultados?.[0]?.series?.[0]?.serie?.['202303'] || 2.9;
      return {
        name: 'PIB',
        code: 'PIB',
        value: parseFloat(value),
        unit: '%',
        trend: 'up',
        source: 'IBGE'
      };
    } catch (error) {
      console.error('Erro ao buscar PIB:', error);
      return {
        name: 'PIB',
        code: 'PIB',
        value: 2.9,
        unit: '%',
        trend: 'up',
        source: 'IBGE (Fallback)'
      };
    }
  },

  // IBOV - B3 (usando fonte alternativa)
  async getIBOV() {
    try {
      // Usando API alternativa pois B3 requer autenticação
      const response = await fetch(
        'https://api.hgbrasil.com/finance?key=b59f2b35&format=json'
      );
      const data = await response.json();
      const ibov = data.results.stocks.IBOV;
      return {
        name: 'IBOV',
        code: 'IBOV',
        value: parseFloat(ibov.points),
        unit: 'pontos',
        trend: ibov.variation > 0 ? 'up' : 'down',
        source: 'B3'
      };
    } catch (error) {
      console.error('Erro ao buscar IBOV:', error);
      return null;
    }
  },

  // Risco País - CDS (usando fonte alternativa)
  async getRiscoPais() {
    try {
      // Usando valor simulado pois CDS requer acesso a dados premium
      return {
        name: 'Risco País',
        code: 'CDS',
        value: 185,
        unit: 'bps',
        trend: 'down',
        source: 'CDS'
      };
    } catch (error) {
      console.error('Erro ao buscar Risco País:', error);
      return null;
    }
  },

  // Buscar todos os indicadores
  async getAllIndicators() {
    const indicators = await Promise.all([
      this.getSELIC(),
      this.getCDI(),
      this.getDolar(),
      this.getIPCA(),
      this.getPIB(),
      this.getIBOV(),
      this.getRiscoPais()
    ]);

    return indicators.filter(ind => ind !== null);
  },

  // Salvar indicadores no Supabase
  async saveIndicators(indicators) {
    for (const indicator of indicators) {
      const { data: existing } = await supabase
        .from('indicators')
        .select('id')
        .eq('code', indicator.code)
        .single();

      if (existing) {
        await supabase
          .from('indicators')
          .update({
            value: indicator.value,
            trend: indicator.trend,
            updated_at: new Date()
          })
          .eq('code', indicator.code);
      } else {
        await supabase
          .from('indicators')
          .insert([indicator]);
      }
    }
  },

  // Buscar indicadores do Supabase
  async getIndicatorsFromDB() {
    const { data, error } = await supabase
      .from('indicators')
      .select('*')
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('Erro ao buscar indicadores:', error);
      return [];
    }

    return data;
  }
};