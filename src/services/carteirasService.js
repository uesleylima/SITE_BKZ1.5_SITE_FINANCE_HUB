import { supabase } from '@/lib/customSupabaseClient';
import { withRetry } from '@/services/retryService';

export const carteirasService = {
  async getCarteiras(filters = {}) {
    return withRetry(async () => {
      let query = supabase
        .from('carteiras')
        .select('*, carteira_ativos(*)')
        .eq('ativo', true);

      if (filters.tipo && filters.tipo !== 'Todas') {
        query = query.eq('tipo', filters.tipo);
      }

      if (filters.provedora && filters.provedora !== 'Todas') {
        query = query.eq('provedora', filters.provedora);
      }

      if (filters.ordenarPor) {
        switch (filters.ordenarPor) {
          case 'Retorno ↓':
            query = query.order('retorno_12m', { ascending: false });
            break;
          case 'Volatilidade':
            query = query.order('volatilidade', { ascending: true }); 
            break;
          case 'Dividend Yield':
            query = query.order('dividend_yield', { ascending: false });
            break;
          case 'Recente':
          default:
            query = query.order('data_atualizacao', { ascending: false });
            break;
        }
      }

      const { data, error } = await query;
      if (error) throw error;
      
      if (filters.searchKeyword) {
        const lowerKeyword = filters.searchKeyword.toLowerCase();
        return data.filter(c => 
          c.nome.toLowerCase().includes(lowerKeyword) || 
          c.descricao?.toLowerCase().includes(lowerKeyword) ||
          c.provedora.toLowerCase().includes(lowerKeyword)
        );
      }

      return data;
    });
  },

  async getCarteiraById(id) {
    return withRetry(async () => {
      const { data, error } = await supabase
        .from('carteiras')
        .select('*, carteira_ativos(*)')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data;
    });
  },

  async createCarteira(carteiraData, ativos = []) {
    return withRetry(async () => {
      const { data: carteira, error: carteiraError } = await supabase
        .from('carteiras')
        .insert([carteiraData])
        .select()
        .single();

      if (carteiraError) throw carteiraError;

      if (ativos.length > 0) {
        const ativosWithId = ativos.map(ativo => ({
          ...ativo,
          carteira_id: carteira.id
        }));

        const { error: ativosError } = await supabase
          .from('carteira_ativos')
          .insert(ativosWithId);

        if (ativosError) throw ativosError;
      }

      return carteira;
    });
  },

  async updateCarteira(id, carteiraData) {
    return withRetry(async () => {
      const { data, error } = await supabase
        .from('carteiras')
        .update(carteiraData)
        .eq('id', id)
        .select();

      if (error) throw error;
      return data;
    });
  },

  async deleteCarteira(id) {
    return withRetry(async () => {
      const { error } = await supabase
        .from('carteiras')
        .delete()
        .eq('id', id);

      if (error) throw error;
    });
  },

  findAcoesRepetidas(carteiras = []) {
    const frequencyMap = {};
    
    carteiras.forEach(carteira => {
      if (carteira.carteira_ativos) {
        carteira.carteira_ativos.forEach(ativo => {
          if (!frequencyMap[ativo.ativo_ticker]) {
            frequencyMap[ativo.ativo_ticker] = {
              ticker: ativo.ativo_ticker,
              nome: ativo.ativo_nome,
              count: 0,
              carteiras: []
            };
          }
          frequencyMap[ativo.ativo_ticker].count++;
          frequencyMap[ativo.ativo_ticker].carteiras.push({
             id: carteira.id,
             nome: carteira.nome,
             provedora: carteira.provedora
          });
        });
      }
    });

    return Object.values(frequencyMap)
      .filter(item => item.count > 1)
      .sort((a, b) => b.count - a.count);
  }
};