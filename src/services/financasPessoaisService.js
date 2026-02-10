import { supabase } from '@/lib/customSupabaseClient';
import { ESTRUTURA_VAZIA_RECEITAS, ESTRUTURA_VAZIA_GASTOS } from '@/utils/financasConstants';
import { 
  calcularTotalReceitas, 
  calcularTotalGastos, 
  calcularTotalPorCategoria 
} from '@/utils/financasUtils';
import { safeUpsert } from '@/utils/supabaseUpsert';
import { withRetry } from '@/services/retryService';

export const financasPessoaisService = {
  calcularTotalReceitas,
  calcularTotalGastos,

  async salvarFinancasPessoais(userId, mesAno, dados) {
      if (!userId) return null;
      try {
          const [ano, mes] = mesAno.split('-').map(Number);
          return await this.salvarHistoricoMes(userId, mes, ano, dados);
      } catch (error) {
          console.error('Error saving finances:', error);
          throw error;
      }
  },

  async buscarFinancasPessoais(userId, mesAno) {
      if (!userId) return null;
      try {
          const [ano, mes] = mesAno.split('-').map(Number);
          return await this.buscarDadosMes(userId, mes, ano);
      } catch (error) {
          console.error('Error fetching finances:', error);
          return null;
      }
  },

  async salvarGeracaoCaixa(userId, valor, percentual, totalReceitas, totalGastos) {
    if (!userId) return null;
    return withRetry(async () => {
        try {
            const today = new Date();
            const mesAno = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
            
            const payload = {
                user_id: userId,
                mes_ano: mesAno,
                valor_geracao: valor,
                percentual_geracao: percentual,
                total_receitas: totalReceitas,
                total_gastos: totalGastos,
                atualizada_em: new Date().toISOString()
            };

            const { data, error } = await safeUpsert(
                'geracao_caixa_mensal', 
                payload, 
                { user_id: userId, mes_ano: mesAno }
            );

            if (error) throw error;
            return data;
        } catch (err) {
            console.error('Erro ao salvar geração de caixa:', err);
            throw err;
        }
    });
  },

  async buscarGeracaoCaixaMensal(userId) {
      if (!userId) return null;
      return withRetry(async () => {
          try {
              const { data, error } = await supabase
                  .from('geracao_caixa_mensal')
                  .select('*')
                  .eq('user_id', userId)
                  .order('mes_ano', { ascending: false });
              
              if (error) throw error;
              return data;
          } catch (err) {
              console.error('Erro ao buscar geração de caixa mensal:', err);
              return [];
          }
      });
  },

  async buscarGeracaoCaixaAtual(userId) {
      if (!userId) return null;
      return withRetry(async () => {
          try {
              const today = new Date();
              const mesAno = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

              const { data, error } = await supabase
                  .from('geracao_caixa_mensal')
                  .select('*')
                  .eq('user_id', userId)
                  .eq('mes_ano', mesAno)
                  .maybeSingle();
              
              if (error) throw error;
              return data;
          } catch (err) {
              console.error('Erro ao buscar geração de caixa atual:', err);
              return null;
          }
      });
  },

  async buscarDadosMes(userId, mes, ano) {
    if (!userId) return null;

    return withRetry(async () => {
        try {
            const dataStr = `${ano}-${String(mes).padStart(2, '0')}-01`;
            
            const { data, error } = await supabase
                .from('acompanhamento_mensal')
                .select('*')
                .eq('user_id', userId)
                .eq('mes', dataStr)
                .maybeSingle();

            if (error) throw error;

            if (data) {
                if (data.dados) return data.dados;

                const fallbackReceitas = JSON.parse(JSON.stringify(ESTRUTURA_VAZIA_RECEITAS));
                const fallbackGastos = JSON.parse(JSON.stringify(ESTRUTURA_VAZIA_GASTOS));

                if (data.receitas_fixas) fallbackReceitas.fixas_customizadas.push({ nome: 'Saldo Importado (Fixas)', valor: data.receitas_fixas });
                
                return {
                    receitas: fallbackReceitas,
                    gastos: fallbackGastos
                };
            }
            
            return {
              receitas: JSON.parse(JSON.stringify(ESTRUTURA_VAZIA_RECEITAS)),
              gastos: JSON.parse(JSON.stringify(ESTRUTURA_VAZIA_GASTOS))
            };
        } catch (err) {
            console.error('Erro ao buscar dados do mês:', err);
            // Return empty structure on error
            return {
              receitas: JSON.parse(JSON.stringify(ESTRUTURA_VAZIA_RECEITAS)),
              gastos: JSON.parse(JSON.stringify(ESTRUTURA_VAZIA_GASTOS))
            };
        }
    });
  },

  async buscarDados12Meses(userId) {
    if (!userId) return [];
    
    return withRetry(async () => {
        try {
            const { data, error } = await supabase
                .from('acompanhamento_mensal')
                .select('mes, total_receitas, total_gastos')
                .eq('user_id', userId)
                .order('mes', { ascending: true })
                .limit(12);
            
            if (error) throw error;

            if (data) {
                return data.map(d => ({
                    mes: new Date(d.mes + 'T12:00:00').toLocaleDateString('pt-BR', { month: 'short' }), 
                    receitas: d.total_receitas || 0,
                    gastos: d.total_gastos || 0
                }));
            }
            return [];
        } catch (err) {
            console.error('Erro ao buscar dados 12 meses:', err);
            return [];
        }
    });
  },

  async buscarMetaAporte(userId) {
     if (!userId) return 0;
     try {
         const { data } = await supabase
            .from('metas_financeiras')
            .select('valor_meta') 
            .eq('user_id', userId)
            .eq('categoria', 'aporte')
            .maybeSingle();
         
         if (data) return data.valor_meta;
     } catch (e) { 
         // Silent fail
     }
     return 0;
  },

  async salvarHistoricoMes(userId, mes, ano, dados) {
    if (!userId) return;

    return withRetry(async () => {
        try {
            const totalReceitas = calcularTotalReceitas(dados.receitas);
            const totalGastos = calcularTotalGastos(dados.gastos);
            const geracaoCaixa = totalReceitas - totalGastos;
            const dataStr = `${ano}-${String(mes).padStart(2, '0')}-01`;

            const payload = {
                user_id: userId,
                mes: dataStr,
                receitas_fixas: calcularTotalPorCategoria(dados.receitas, 'fixas'),
                receitas_variaveis: calcularTotalPorCategoria(dados.receitas, 'variaveis'),
                receitas_extraordinarias: calcularTotalPorCategoria(dados.receitas, 'extraordinarias'),
                receitas_futuras: calcularTotalPorCategoria(dados.receitas, 'futuras'),
                gastos_fixos: calcularTotalPorCategoria(dados.gastos, 'fixos'),
                gastos_variaveis: calcularTotalPorCategoria(dados.gastos, 'variaveis'),
                gastos_financeiros: calcularTotalPorCategoria(dados.gastos, 'financeiros'),
                gastos_urgencia: calcularTotalPorCategoria(dados.gastos, 'urgencia'),
                total_receitas: totalReceitas,
                total_gastos: totalGastos,
                geracao_caixa: geracaoCaixa,
                percentual_geracao: totalReceitas > 0 ? (geracaoCaixa / totalReceitas) * 100 : 0,
                dados: dados, 
                atualizada_em: new Date().toISOString()
            };

            const { data, error } = await safeUpsert(
                'acompanhamento_mensal', 
                payload, 
                { user_id: userId, mes: dataStr }
            );

            if (error) throw error;
            return data;
        } catch (err) {
            console.error('Erro ao salvar histórico do mês:', err);
            throw err;
        }
    });
  }
};