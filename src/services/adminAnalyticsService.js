import { supabase } from '@/lib/customSupabaseClient';

export const adminAnalyticsService = {
  async calculateKPIs() {
    try {
      const { data: products } = await supabase.from('products').select('*');
      const { data: indicators } = await supabase.from('indicators').select('*');
      const { data: posts } = await supabase.from('posts').select('*');

      // Calcular força média
      const averageStrength = products?.length > 0
        ? products.reduce((sum, p) => sum + (p.strength || 0), 0) / products.length
        : 0;

      // Indicadores em alta/baixa
      const indicatorsUp = indicators?.filter(i => i.trend === 'up').length || 0;
      const indicatorsDown = indicators?.filter(i => i.trend === 'down').length || 0;

      // Posts publicados
      const postsPublished = posts?.filter(p => p.status === 'published').length || 0;

      // Produtos em alta/baixa
      const topProducts = products
        ? [...products].sort((a, b) => (b.strength || 0) - (a.strength || 0))
            .slice(0, 3)
            .map(p => p.name)
        : [];

      const bottomProducts = products
        ? [...products].sort((a, b) => (a.strength || 0) - (b.strength || 0))
            .slice(0, 3)
            .map(p => p.name)
        : [];

      return {
        averageStrength,
        indicatorsUp,
        indicatorsDown,
        postsPublished,
        topProducts,
        bottomProducts,
        marketTrend: indicatorsUp > indicatorsDown ? 'Em Alta' : 'Em Baixa',
        postActivity: postsPublished > 5 ? 'Alta' : 'Normal',
        strengthTrend: averageStrength > 60 ? 'up' : 'down'
      };
    } catch (error) {
      console.error('Erro ao calcular KPIs:', error);
      return null;
    }
  }
};