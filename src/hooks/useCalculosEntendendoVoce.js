
import { useMemo } from 'react';
import { TrendingUp, Scale, AlertTriangle } from 'lucide-react';

export function useCalculosEntendendoVoce(data) {
  
  const calcularIdade = (dataNascimento) => {
    if (!dataNascimento) return null;
    const hoje = new Date();
    const nascimento = new Date(dataNascimento);
    let idade = hoje.getFullYear() - nascimento.getFullYear();
    const m = hoje.getMonth() - nascimento.getMonth();
    if (m < 0 || (m === 0 && hoje.getDate() < nascimento.getDate())) {
      idade--;
    }
    return idade;
  };

  const calcularBonusMensal = useMemo(() => {
    if (!data || !data.bonus_comissoes) return 0;
    return Number(data.valor_bonus_anual || 0) / 12;
  }, [data]);

  const calcularPLRMensal = useMemo(() => {
    if (!data || !data.plr_participacao_lucros) return 0;
    return Number(data.valor_plr_anual || 0) / 12;
  }, [data]);

  const calcularRendaMensalComBonusePLR = useMemo(() => {
    if (!data) return 0;
    const liquido = Number(data.renda_mensal_liquida || 0);
    const bonus = calcularBonusMensal;
    const plr = calcularPLRMensal;
    return liquido + bonus + plr;
  }, [data, calcularBonusMensal, calcularPLRMensal]);

  const calcularRendaOutrasFontes = useMemo(() => {
    if (!data || !data.outras_fontes_renda) return 0;
    let total = 0;
    
    // Aluguel
    if (data.outras_fontes_renda.aluguel_imoveis) {
      total += Number(data.outras_fontes_renda.valor_aluguel_mensal || 0);
    }
    
    // Investimentos
    if (data.outras_fontes_renda.renda_investimentos) {
      total += Number(data.outras_fontes_renda.valor_renda_investimentos_mensal || 0);
    }
    
    // Outras
    if (Array.isArray(data.outras_fontes_renda.outras)) {
      data.outras_fontes_renda.outras.forEach(item => {
        total += Number(item.valor || 0);
      });
    }
    
    return total;
  }, [data]);

  const calcularRendaFamiliarMensal = useMemo(() => {
    if (!data) return 0;
    
    const principal = calcularRendaMensalComBonusePLR;
    const outras = calcularRendaOutrasFontes;
    let conjuge = 0;

    if (data.estado_civil === 'Casado(a)' || data.estado_civil === 'União Estável') {
      conjuge += Number(data.renda_mensal_principal_conjuge || 0);
      conjuge += Number(data.outras_rendas_conjuge_mensal || 0);
    }
    
    return principal + outras + conjuge;
  }, [data, calcularRendaMensalComBonusePLR, calcularRendaOutrasFontes]);

  const calcularRendaAnualEstimada = useMemo(() => {
    if (!data) return 0;
    let anual = Number(data.renda_mensal_liquida || 0) * 12;
    
    if (data.recebe_13_salario) {
      anual += Number(data.renda_mensal_liquida || 0);
    }
    if (data.bonus_comissoes) {
      anual += Number(data.valor_bonus_anual || 0);
    }
    if (data.plr_participacao_lucros) {
      anual += Number(data.valor_plr_anual || 0);
    }

    anual += calcularRendaOutrasFontes * 12;

    if (data.estado_civil === 'Casado(a)' || data.estado_civil === 'União Estável') {
       let conjugeAnual = (Number(data.renda_mensal_principal_conjuge || 0) + Number(data.outras_rendas_conjuge_mensal || 0)) * 12;
       anual += conjugeAnual;
    }
    
    return anual;
  }, [data, calcularRendaOutrasFontes]);

  const calcularSaldoPatrimonial = useMemo(() => {
    if (!data) return 0;
    const patrimonio = Number(data.patrimonio_estimado_total || 0);
    const dividas = Number(data.dividas_atuais_total || 0);
    return patrimonio - dividas;
  }, [data]);

  const calcularIndiceEndividamento = useMemo(() => {
    if (!data) return 0;
    const mensal = calcularRendaFamiliarMensal;
    if (mensal === 0) return 0;
    return (Number(data.dividas_atuais_total || 0) / mensal) * 100; 
  }, [data, calcularRendaFamiliarMensal]);

  const calcularMesesReserva = useMemo(() => {
     if (!data) return 0;
     const mensal = calcularRendaFamiliarMensal;
     const saldo = calcularSaldoPatrimonial;
     if (mensal <= 0) return 0;
     return saldo / mensal;
  }, [data, calcularRendaFamiliarMensal, calcularSaldoPatrimonial]);

  const determinarStatusSaude = () => {
    const saldo = calcularSaldoPatrimonial;
    
    if (saldo > 0) {
        return {
            status: 'positive',
            label: 'Saldo Patrimonial: Positivo',
            color: 'text-emerald-400',
            bgColor: 'bg-emerald-950/30 border-emerald-900/50',
            icon: TrendingUp,
            message: 'Seu patrimônio supera suas dívidas. Excelente base para construir riqueza.'
        };
    } else if (saldo === 0) {
        return {
            status: 'neutral',
            label: 'Saldo Patrimonial: Neutro',
            color: 'text-yellow-400',
            bgColor: 'bg-yellow-950/30 border-yellow-900/50',
            icon: Scale,
            message: 'Seus bens e dívidas estão equilibrados. O foco agora é acumular ativos.'
        };
    } else {
        return {
            status: 'negative',
            label: 'Saldo Patrimonial: Negativo',
            color: 'text-red-400',
            bgColor: 'bg-red-950/30 border-red-900/50',
            icon: AlertTriangle,
            message: 'Suas dívidas superam seus bens. A prioridade deve ser o saneamento financeiro.'
        };
    }
  };

  const gerarResumoConsolidado = () => {
    if (!data) return {};

    return {
      pessoal: {
        nome: data.nome_completo,
        cpf: data.cpf,
        dataNascimento: data.data_nascimento,
        estadoCivil: data.estado_civil,
        telefone: data.telefone,
        email: data.email
      },
      conjuge: {
        nome: data.conjuge?.nome,
        profissao: data.conjuge?.profissao
      },
      familia: {
        paiVivo: data.familia?.pai_vivo,
        maeViva: data.familia?.mae_viva,
        temFilhos: data.familia?.possui_filhos,
        filhos: data.familia?.filhos || [],
        temIrmaos: data.familia?.possui_irmaos,
        irmaos: data.familia?.irmaos || [],
        temOutrosDependentes: data.familia?.outros_dependentes,
        outrosDependentes: data.familia?.dependentes || []
      },
      profissional: {
        profissao: data.profissao_principal,
        tipoContratacao: data.tipo_contratacao,
        tempoNaFuncao: data.tempo_na_funcao,
        estabilidadePercebida: data.estabilidade_percebida,
        empresaAtual: data.empresa_atual
      },
      renda: {
        rendaMensalLiquida: data.renda_mensal_liquida,
        recebe13Salario: data.recebe_13_salario,
        recebeBonusComissoes: data.bonus_comissoes,
        valorBonusMedioAno: data.valor_bonus_anual,
        recebePLR: data.plr_participacao_lucros,
        valorPLRMedioAno: data.valor_plr_anual
      },
      outrasRendas: {
        recebeAluguel: data.outras_fontes_renda?.aluguel_imoveis,
        valorAluguelMensal: data.outras_fontes_renda?.valor_aluguel_mensal,
        rendaInvestimentos: data.outras_fontes_renda?.renda_investimentos,
        valorRendaInvestimentosMensal: data.outras_fontes_renda?.valor_renda_investimentos_mensal,
        listaOutrasFontes: data.outras_fontes_renda?.outras || []
      },
      rendaFamiliar: {
        rendaConiuge: data.renda_mensal_principal_conjuge,
        outrasRendasConiuge: data.outras_rendas_conjuge_mensal,
        tipoRendaConjuge: data.tipo_renda_conjuge
      },
      financeiro: {
        dividasAtuais: data.dividas_atuais_total,
        patrimonioEstimado: data.patrimonio_estimado_total,
        objetivoPrincipal: data.objetivo_principal,
        objetivoDescricao: data.objetivo_descricao,
        saldoPatrimonial: calcularSaldoPatrimonial
      },
      confirmacao: {
        confirmacaoDados: data.confirmacao_dados,
        dataConfirmacao: data.data_confirmacao
      }
    };
  };

  const calcularProgressoGeral = () => {
    if (!data) return 0;
    let totalFields = 0;
    let filledFields = 0;

    const check = (val) => {
      totalFields++;
      if (val !== null && val !== '' && val !== undefined) filledFields++;
    };

    // Phase 1
    check(data.nome_completo);
    check(data.cpf);
    check(data.data_nascimento);
    check(data.estado_civil);
    
    // Phase 2
    check(data.profissao_principal);
    check(data.tipo_contratacao);
    check(data.renda_mensal_liquida);
    
    // Phase 3
    check(data.dividas_atuais_total);
    check(data.patrimonio_estimado_total);
    check(data.objetivo_principal);
    
    // Phase 4
    check(data.confirmacao_dados);

    return Math.round((filledFields / totalFields) * 100);
  };

  const formatarMoeda = (valor) => {
    if (valor === null || valor === undefined) return 'R$ 0,00';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  };

  const formatarCPF = (cpf) => {
    if (!cpf) return '';
    const cleaned = ('' + cpf).replace(/\D/g, '');
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{3})(\d{2})$/);
    if (match) {
      return `${match[1]}.${match[2]}.${match[3]}-${match[4]}`;
    }
    return cpf;
  };

  const formatarTelefone = (telefone) => {
    if (!telefone) return '';
    const cleaned = ('' + telefone).replace(/\D/g, '');
    const match11 = cleaned.match(/^(\d{2})(\d{5})(\d{4})$/);
    if (match11) {
      return `(${match11[1]}) ${match11[2]}-${match11[3]}`;
    }
    const match10 = cleaned.match(/^(\d{2})(\d{4})(\d{4})$/);
    if (match10) {
      return `(${match10[1]}) ${match10[2]}-${match10[3]}`;
    }
    return telefone;
  };

  return {
    calcularIdade,
    calcularBonusMensal,
    calcularPLRMensal,
    calcularRendaMensalComBonusePLR,
    calcularRendaOutrasFontes,
    calcularRendaFamiliarMensal,
    calcularRendaAnualEstimada,
    calcularSaldoPatrimonial,
    calcularIndiceEndividamento,
    calcularMesesReserva,
    determinarStatusSaude,
    gerarResumoConsolidado,
    calcularProgressoGeral,
    formatarMoeda,
    formatarCPF,
    formatarTelefone
  };
}
