import { useMemo } from 'react';

export function useFerramentaMelhoria(dados, classificacao) {
  const analise = useMemo(() => {
    if (!dados || !classificacao) return null;

    // Análise de pontos fortes
    const pontosFortes = [];
    
    if (classificacao.scoreRenda >= 70) {
      pontosFortes.push({
        titulo: 'Renda Estável',
        descricao: 'Sua renda está acima da média',
        score: classificacao.scoreRenda,
        impacto: 'Alto'
      });
    }

    if (classificacao.scorePatrimonio >= 70) {
      pontosFortes.push({
        titulo: 'Patrimônio Significativo',
        descricao: 'Você tem bom acúmulo de ativos',
        score: classificacao.scorePatrimonio,
        impacto: 'Alto'
      });
    }

    if (classificacao.scoreCartoes >= 70) {
      pontosFortes.push({
        titulo: 'Histórico de Pagamentos',
        descricao: 'Suas faturas estão em dia',
        score: classificacao.scoreCartoes,
        impacto: 'Médio'
      });
    }

    if (classificacao.scoreReserva >= 70) {
      pontosFortes.push({
        titulo: 'Reserva de Emergência',
        descricao: 'Você tem liquidez adequada',
        score: classificacao.scoreReserva,
        impacto: 'Alto'
      });
    }

    // Análise de pontos fracos
    const pontosFracos = [];

    if (classificacao.scoreRenda < 70) {
      pontosFracos.push({
        titulo: 'Renda Baixa',
        descricao: 'Sua renda está abaixo do ideal',
        score: classificacao.scoreRenda,
        impacto: 'Alto',
        acao: 'Buscar promoção ou renda complementar'
      });
    }

    if (classificacao.scorePatrimonio < 70) {
      pontosFracos.push({
        titulo: 'Patrimônio Limitado',
        descricao: 'Você precisa acumular mais ativos',
        score: classificacao.scorePatrimonio,
        impacto: 'Alto',
        acao: 'Investir em ativos que gerem retorno'
      });
    }

    if (classificacao.scoreComprometimento < 70) {
      pontosFracos.push({
        titulo: 'Comprometimento Alto',
        descricao: 'Seus gastos estão muito altos',
        score: classificacao.scoreComprometimento,
        impacto: 'Alto',
        acao: 'Reduzir despesas e aumentar poupança'
      });
    }

    if (classificacao.scoreReserva < 70) {
      pontosFracos.push({
        titulo: 'Reserva Insuficiente',
        descricao: 'Você precisa de mais liquidez',
        score: classificacao.scoreReserva,
        impacto: 'Alto',
        acao: 'Acumular 6 meses de despesas'
      });
    }

    if (classificacao.scoreLiquidez < 70) {
      pontosFracos.push({
        titulo: 'Liquidez Baixa',
        descricao: 'Seus ativos não são líquidos',
        score: classificacao.scoreLiquidez,
        impacto: 'Médio',
        acao: 'Diversificar em ativos mais líquidos'
      });
    }

    // Simulador de evolução
    const simularEvolucao = (melhorias) => {
      let novoScore = classificacao.scoreGeral;
      let novoNivel = classificacao.nivel;

      // Aplicar melhorias
      if (melhorias.renda) novoScore += melhorias.renda * 0.20;
      if (melhorias.patrimonio) novoScore += melhorias.patrimonio * 0.25;
      if (melhorias.reserva) novoScore += melhorias.reserva * 0.15;
      if (melhorias.comprometimento) novoScore += melhorias.comprometimento * 0.15;
      if (melhorias.liquidez) novoScore += melhorias.liquidez * 0.10;
      if (melhorias.cartoes) novoScore += melhorias.cartoes * 0.10;
      if (melhorias.bancos) novoScore += melhorias.bancos * 0.05;

      novoScore = Math.min(100, novoScore);

      // Determinar novo nível
      if (novoScore >= 85) {
        novoNivel = 'elite';
      } else if (novoScore >= 75) {
        novoNivel = 'private';
      } else if (novoScore >= 50) {
        novoNivel = 'premium';
      } else {
        novoNivel = 'advance';
      }

      return {
        scoreAtual: classificacao.scoreGeral,
        novoScore: Math.round(novoScore),
        melhoria: Math.round(novoScore - classificacao.scoreGeral),
        nivelAtual: classificacao.nivel,
        novoNivel: novoNivel,
        evoluiu: novoNivel !== classificacao.nivel
      };
    };

    // Plano de ação (próximos 90 dias)
    const planoAcao = [
      {
        periodo: '0-30 dias',
        titulo: 'Fase 1: Estabilização',
        tarefas: [
          'Revisar e reduzir despesas desnecessárias',
          'Garantir pagamento de todas as faturas em dia',
          'Começar a acumular reserva de emergência',
          'Conectar mais instituições financeiras'
        ],
        impactoEsperado: '+5-10 pontos'
      },
      {
        periodo: '30-60 dias',
        titulo: 'Fase 2: Acumulação',
        tarefas: [
          'Aumentar poupança mensal',
          'Investir em ativos de renda fixa',
          'Manter comprometimento abaixo de 30%',
          'Revisar e otimizar investimentos'
        ],
        impactoEsperado: '+10-15 pontos'
      },
      {
        periodo: '60-90 dias',
        titulo: 'Fase 3: Evolução',
        tarefas: [
          'Atingir 6 meses de reserva',
          'Diversificar investimentos',
          'Buscar aumento de renda',
          'Preparar para próximo nível'
        ],
        impactoEsperado: '+15-20 pontos'
      }
    ];

    // Acompanhamento de progresso
    const progresso = {
      scoreAtual: classificacao.scoreGeral,
      scoreMeta: classificacao.nivel === 'advance' ? 75 : 85,
      percentualProgresso: Math.round((classificacao.scoreGeral / (classificacao.nivel === 'advance' ? 75 : 85)) * 100),
      diasRestantes: 90,
      tarefasCompletas: 0,
      tarefasTotal: 12
    };

    return {
      pontosFortes,
      pontosFracos,
      simularEvolucao,
      planoAcao,
      progresso
    };
  }, [dados, classificacao]);

  return analise;
}