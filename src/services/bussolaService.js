import { supabase } from '@/lib/customSupabaseClient';

class BussolaService {
  /**
   * Get economic indicators
   */
  async getEconomicIndicators() {
    try {
      const { data, error } = await supabase
        .from('economic_indicators')
        .select('*')
        .order('indicator_name');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('[Bussola] Error fetching indicators:', error);
      return [];
    }
  }

  /**
   * Get market temperature
   */
  async getMarketTemperature() {
    try {
      const { data, error } = await supabase
        .from('market_temperature')
        .select('*')
        .order('asset_class');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('[Bussola] Error fetching temperature:', error);
      return [];
    }
  }

  /**
   * Get compass directions
   */
  async getCompassDirections() {
    try {
      const { data, error } = await supabase
        .from('compass_directions')
        .select('*');

      if (error) throw error;

      // Define a custom sort order for N, NE, E, SE, S, SO, O, NO
      const directionOrder = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
      const sortedData = data ? data.sort((a, b) => {
        return directionOrder.indexOf(a.direction) - directionOrder.indexOf(b.direction);
      }) : [];

      return sortedData;
    } catch (error) {
      console.error('[Bussola] Error fetching directions:', error);
      return [];
    }
  }

  /**
   * Get trending topics
   */
  async getTrendingTopics() {
    try {
      const { data, error } = await supabase
        .from('trending_topics')
        .select('*')
        .order('rank');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('[Bussola] Error fetching trending topics:', error);
      return [];
    }
  }

  /**
   * Get market noise
   */
  async getMarketNoise() {
    try {
      const { data, error } = await supabase
        .from('market_noise')
        .select('*')
        .order('sentiment_score', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('[Bussola] Error fetching market noise:', error);
      return [];
    }
  }

  /**
   * Get temperature color
   */
  getTemperatureColor(score) {
    if (score >= 75) return 'green';
    if (score >= 50) return 'yellow';
    if (score >= 25) return 'orange';
    return 'red';
  }

  /**
   * Get temperature label
   */
  getTemperatureLabel(score) {
    if (score >= 75) return 'Muito Quente';
    if (score >= 50) return 'Quente';
    if (score >= 25) return 'Morno';
    return 'Frio';
  }

  /**
   * Calculate overall market temperature
   */
  calculateOverallTemperature(temperatures) {
    if (!temperatures || temperatures.length === 0) return 50;
    
    const total = temperatures.reduce((sum, t) => sum + Number(t.temperature_score), 0);
    return Math.round(total / temperatures.length);
  }

  /**
   * Get compass angle for direction (Degrees, N=0/360)
   */
  getCompassAngle(direction) {
    const angles = {
      'N': 0,      // Renda Fixa
      'NE': 45,    // Fundos
      'E': 90,     // Imobiliário
      'SE': 135,   // Exterior
      'S': 180,    // Renda Variável
      'SO': 225,   // Alternativos
      'SW': 225,   // Alias for SO
      'O': 270,    // Empreender
      'W': 270,    // Alias for O
      'NO': 315,   // Reserva
      'NW': 315    // Alias for NO
    };
    return angles[direction] !== undefined ? angles[direction] : 0;
  }

  /**
   * Get trend indicator
   */
  getTrendIndicator(trend) {
    switch (trend) {
      case 'up':
        return '↑';
      case 'down':
        return '↓';
      case 'stable':
        return '→';
      default:
        return '→';
    }
  }

  /**
   * Get sentiment emoji
   */
  getSentimentEmoji(sentiment) {
    switch (sentiment) {
      case 'positive':
        return '😊';
      case 'neutral':
        return '😐';
      case 'negative':
        return '😟';
      default:
        return '😐';
    }
  }

  /**
   * Get sentiment label
   */
  getSentimentLabel(sentiment) {
    switch (sentiment) {
      case 'positive':
        return 'OTIMISTA';
      case 'neutral':
        return 'NEUTRO';
      case 'negative':
        return 'PESSIMISTA';
      default:
        return 'NEUTRO';
    }
  }

  /**
   * Get sentiment color
   */
  getSentimentColor(sentiment) {
    switch (sentiment) {
      case 'positive':
        return 'green';
      case 'neutral':
        return 'yellow';
      case 'negative':
        return 'red';
      default:
        return 'gray';
    }
  }
}

export const bussolaService = new BussolaService();