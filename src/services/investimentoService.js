import { supabase } from '@/lib/customSupabaseClient';
import { pipedriveActivityService } from './pipedriveActivityService';
import { safeUpsert } from '@/utils/supabaseUpsert';
import { withRetry } from '@/services/retryService';
import { safeReplace } from '@/utils/stringUtils';

/**
 * Service to manage the Investment Grid Journey, Database Operations and Pipedrive Sync.
 */
export const investimentoService = {

  // --- Carteira Core ---

  async obterOuCriarCarteira(userId) {
    return withRetry(async () => {
      try {
        let { data, error } = await supabase
          .from('carteiras_investimento')
          .select('*')
          .eq('user_id', userId)
          .order('criada_em', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (error) throw error;

        if (!data) {
          const { data: nova, error: erroCriar } = await supabase
            .from('carteiras_investimento')
            .insert([{ user_id: userId, fase: 1, status: 'em_progresso' }])
            .select()
            .single();
          
          if (erroCriar) throw erroCriar;
          data = nova;

          // Async sync - don't block
          this.sincronizarPipedrive(data.id, 'inicio_jornada', { nome: 'Nova Carteira Iniciada' }).catch(console.warn);
        }

        return data;
      } catch (err) {
        console.error('Erro em obterOuCriarCarteira:', err);
        throw err;
      }
    });
  },

  async atualizarFase(carteiraId, novaFase) {
    return withRetry(async () => {
      try {
        const { data, error } = await supabase
          .from('carteiras_investimento')
          .update({ fase: novaFase, atualizada_em: new Date() })
          .eq('id', carteiraId)
          .select()
          .single();

        if (error) throw error;
        
        this.sincronizarPipedrive(carteiraId, 'atualizacao_fase', { fase: novaFase }).catch(console.warn);
        return data;
      } catch (err) {
        console.error('Erro ao atualizar fase:', err);
        throw err;
      }
    });
  },

  async finalizarJornada(carteiraId) {
    return withRetry(async () => {
      try {
        const { data, error } = await supabase
          .from('carteiras_investimento')
          .update({ status: 'completo', fase: 5, atualizada_em: new Date() })
          .eq('id', carteiraId)
          .select()
          .single();

        if (error) throw error;
        
        this.sincronizarPipedrive(carteiraId, 'finalizacao_jornada', { status: 'completo' }).catch(console.warn);
        return data;
      } catch (err) {
        console.error('Erro ao finalizar jornada:', err);
        throw err;
      }
    });
  },

  // --- CRUD Genérico ---

  async listarItens(tabela, carteiraId) {
    if (!carteiraId) return [];
    
    return withRetry(async () => {
      try {
        const { data, error } = await supabase
          .from(tabela)
          .select('*')
          .eq('carteira_id', carteiraId)
          .order('criada_em', { ascending: false });
        
        if (error) {
            console.error(`Erro ao listar itens da tabela ${tabela}:`, error);
            throw error;
        }
        return data || [];
      } catch (err) {
        console.error(`Erro ao listar itens de ${tabela}:`, err);
        // Return empty array on failure to prevent UI crash
        return [];
      }
    });
  },

  async adicionarItem(tabela, dados, carteiraId) {
    return withRetry(async () => {
      try {
        const dadosComCarteira = { ...dados, carteira_id: carteiraId };
        
        if ('user_id' in dadosComCarteira) {
            delete dadosComCarteira.user_id;
        }
        
        const { data, error } = await supabase
          .from(tabela)
          .insert([dadosComCarteira])
          .select()
          .single();

        if (error) throw error;

        if (dados.valor_atual || dados.valor_estimado || dados.valor_total || dados.saldo_total) {
          await this.recalcularTotais(carteiraId);
        }

        this.sincronizarPipedrive(carteiraId, 'novo_investimento', { 
          tipo: tabela, 
          valor: dados.valor_atual || dados.valor_estimado || dados.valor_total || dados.saldo_total || 0 
        }).catch(console.warn);

        return data;
      } catch (err) {
        console.error(`Erro ao adicionar item em ${tabela}:`, err);
        throw err;
      }
    });
  },

  async removerItem(tabela, id, carteiraId) {
    return withRetry(async () => {
      try {
        const { error } = await supabase
          .from(tabela)
          .delete()
          .eq('id', id);

        if (error) throw error;

        await this.recalcularTotais(carteiraId);
        return true;
      } catch (err) {
        console.error(`Erro ao remover item de ${tabela}:`, err);
        throw err;
      }
    });
  },

  // --- Perfil ---
  async salvarPerfil(carteiraId, dados) {
     return withRetry(async () => {
       try {
         const { data, error } = await safeUpsert(
            'perfil_investidor_carteira',
            { ...dados, carteira_id: carteiraId },
            { carteira_id: carteiraId }
         );

         if (error) throw error;
         return data;
       } catch (err) {
         console.error('Erro ao salvar perfil:', err);
         throw err;
       }
     });
  },

  async obterPerfil(carteiraId) {
     return withRetry(async () => {
       try {
         const { data, error } = await supabase
            .from('perfil_investidor_carteira')
            .select('*')
            .eq('carteira_id', carteiraId)
            .maybeSingle();
         if (error) throw error;
         return data;
       } catch (err) {
         console.error('Erro ao obter perfil:', err);
         return null;
       }
     });
  },

  // --- Cálculos & Dashboard Data ---

  async recalcularTotais(carteiraId) {
    const tabelasValores = [
      { nome: 'instituicoes_financeiras', campo: 'saldo_total' },
      { nome: 'investimentos_renda_fixa', campo: 'valor_atual' },
      { nome: 'investimentos_fundos', campo: 'valor_atual' },
      { nome: 'investimentos_renda_variavel', campo: 'valor_atual' },
      { nome: 'investimentos_exterior', campo: 'valor_atual_brl' },
      { nome: 'investimentos_alternativos', campo: 'valor_atual' },
      { nome: 'reserva_emergencia', campo: 'valor_total' },
      { nome: 'participacoes_negocio', campo: 'valor_atual' },
      { nome: 'bens_imoveis', campo: 'valor_estimado' }
    ];

    let totalGeral = 0;

    for (const tabela of tabelasValores) {
        try {
          const { data } = await supabase
              .from(tabela.nome)
              .select(tabela.campo)
              .eq('carteira_id', carteiraId);
          
          if (data) {
              const subtotal = data.reduce((acc, item) => acc + (Number(item[tabela.campo]) || 0), 0);
              totalGeral += subtotal;
          }
        } catch (e) {
          console.warn(`Failed to calc total for ${tabela.nome}`, e);
        }
    }

    try {
      await supabase
          .from('carteiras_investimento')
          .update({ valor_total: totalGeral, atualizada_em: new Date() })
          .eq('id', carteiraId);
    } catch (e) {
      console.error('Erro ao atualizar total da carteira:', e);
    }
    
    return totalGeral;
  },

  async obterDadosDashboard(userId) {
    try {
      const carteira = await this.obterOuCriarCarteira(userId);
      
      const [inst, rf, fun, rv, ext, alt, res, neg, imov] = await Promise.all([
        this.listarItens('instituicoes_financeiras', carteira.id),
        this.listarItens('investimentos_renda_fixa', carteira.id),
        this.listarItens('investimentos_fundos', carteira.id),
        this.listarItens('investimentos_renda_variavel', carteira.id),
        this.listarItens('investimentos_exterior', carteira.id),
        this.listarItens('investimentos_alternativos', carteira.id),
        this.listarItens('reserva_emergencia', carteira.id),
        this.listarItens('participacoes_negocio', carteira.id),
        this.listarItens('bens_imoveis', carteira.id),
      ]);

      const sum = (arr, field = 'valor_atual') => arr?.reduce((acc, i) => acc + (Number(i[field]) || 0), 0) || 0;
      
      const totalImoveis = sum(imov, 'valor_estimado');
      const totalInvestido = sum(rf) + sum(fun) + sum(rv) + sum(ext, 'valor_atual_brl') + sum(alt) + sum(res, 'valor_total') + sum(neg);
      const totalInstituicoes = sum(inst, 'saldo_total');
      
      const totalGeral = totalInvestido + totalImoveis + totalInstituicoes;

      return {
        patrimonioTotal: totalGeral,
        patrimonioInvestido: totalInvestido,
        ativosFisicos: totalImoveis,
        liquidezInstituicoes: totalInstituicoes,
        alocacao: {
          rendaFixa: sum(rf),
          fundos: sum(fun),
          rendaVariavel: sum(rv),
          exterior: sum(ext, 'valor_atual_brl'),
          alternativos: sum(alt),
          reserva: sum(res, 'valor_total'),
          imoveis: totalImoveis
        },
        instituicoes: inst || []
      };
    } catch (error) {
      console.error("Error in obterDadosDashboard:", error);
      // Return safe default structure
      return {
        patrimonioTotal: 0,
        patrimonioInvestido: 0,
        ativosFisicos: 0,
        liquidezInstituicoes: 0,
        alocacao: { rendaFixa: 0, fundos: 0, rendaVariavel: 0, exterior: 0, alternativos: 0, reserva: 0, imoveis: 0 },
        instituicoes: []
      };
    }
  },

  // --- Sincronização Pipedrive ---
  async sincronizarPipedrive(carteiraId, evento, dadosEvento) {
    try {
      const { data: carteira } = await supabase
        .from('carteiras_investimento')
        .select('user_id, valor_total')
        .eq('id', carteiraId)
        .single();
        
      if (!carteira) return;

      let titulo = `Atualização de Carteira: ${evento}`;
      let conteudo = `Valor Total Atual: R$ ${carteira.valor_total?.toLocaleString('pt-BR') || '0,00'}\n`;
      
      if (evento === 'novo_investimento') {
          conteudo += `Novo aporte em: ${dadosEvento.tipo}\nValor: R$ ${dadosEvento.valor}`;
      } else if (evento === 'atualizacao_fase') {
          conteudo += `Cliente avançou para a Fase ${dadosEvento.fase}`;
      } else if (evento === 'finalizacao_jornada') {
          conteudo += `Cliente finalizou o mapeamento de investimentos.`;
      }

      if (pipedriveActivityService && pipedriveActivityService.criarAtividade) {
          await pipedriveActivityService.criarAtividade({
              subject: titulo,
              type: 'Call',
              note: conteudo,
              done: 1
          });
      }
    } catch (err) {
      console.warn('Falha na integração com Pipedrive (API Key ou Rede):', err.message);
    }
  },

  // --- Upload PDF & Parse Logic ---
  async uploadPDF(carteiraId, file, tipoDoc) {
      return withRetry(async () => {
          try {
            // Use safeReplace for filename cleaning
            const cleanName = safeReplace(file.name, /[^a-zA-Z0-9.-]/g, '_');
            const filePath = `${carteiraId}/${Date.now()}_${cleanName}`;
            // Use hardcoded bucket name as per instructions if needed, or stick to constant
            // We will use 'relatorios_investimentos' as requested for the bucket
            const BUCKET_NAME = 'relatorios_investimentos'; 

            const { data, error } = await supabase.storage
                .from(BUCKET_NAME)
                .upload(filePath, file);
            
            if (error) throw new Error(`Falha no upload: ${error.message}`);

            const { data: { publicUrl } } = supabase.storage
                .from(BUCKET_NAME)
                .getPublicUrl(filePath);

            return this.adicionarItem('uploads_pdf_carteira', {
                nome_arquivo: file.name,
                url_arquivo: publicUrl,
                tipo_documento: tipoDoc,
                data_documento: new Date()
            }, carteiraId);
          } catch (err) {
            console.error('Erro no upload de PDF:', err);
            throw err;
          }
      });
  }
};