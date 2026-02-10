import { useMemo } from 'react';

export function useClassificacaoCliente(dados) {
  const classificacao = useMemo(() => {
    if (!dados) return null;

    // Extrair dados
    const rendaMedia = dados.renda.rendaMedia6m || 0;
    const patrimonio = dados.patrimonio.total || 0;
    const reserva = dados.patrimonio.reserva || 0;
    const comprometimento = dados.capacidadePagamento.comprometimento || 0;
    const liquidezMeses = dados.capacidadePagamento.liquidezMeses || 0;
    const indiceBKZ = dados.capacidadePagamento.indiceBKZ || 0;
    const cartoesFaturasEmDia = dados.cartoes.faturasEmDia || false;
    const utilizacaoLimite = dados.cartoes.utilizacaoLimite || 0;
    const bancosValidados = dados.bancos.filter(b => b.status === 'validado').length || 0;

    // Calcular scores parciais (0-100)
    const scoreRenda = Math.min((rendaMedia / 10000) * 100, 100);
    const scorePatrimonio = Math.min((patrimonio / 500000) * 100, 100);
    const scoreReserva = Math.min((reserva / 50000) * 100, 100);
    const scoreComprometimento = Math.max(100 - (comprometimento * 2), 0);
    const scoreLiquidez = Math.min((liquidezMeses / 6) * 100, 100);
    const scoreCartoes = (cartoesFaturasEmDia ? 50 : 0) + (utilizacaoLimite < 50 ? 50 : 25);
    const scoreBancos = Math.min((bancosValidados / 2) * 100, 100);

    // Score geral (média ponderada)
    const scoreGeral = (
      scoreRenda * 0.20 +
      scorePatrimonio * 0.25 +
      scoreReserva * 0.15 +
      scoreComprometimento * 0.15 +
      scoreLiquidez * 0.10 +
      scoreCartoes * 0.10 +
      scoreBancos * 0.05
    );

    // Determinar nível (4 níveis)
    let nivel, nomeNivel, cor1, cor2, icone, descricao, limiteCreditoSugerido, numeroCartao;

    // Gerar número simples do cartão (7 dígitos)
    numeroCartao = Math.floor(1000000 + Math.random() * 9000000).toString();

    if (scoreGeral >= 85) {
      nivel = 'elite';
      nomeNivel = 'BKZ Elite';
      cor1 = '#E5E4E2'; // Platina
      cor2 = '#1a1a1a'; // Preto
      icone = '⭐';
      descricao = 'ELITE';
      limiteCreditoSugerido = Math.round(rendaMedia * 15);
    } else if (scoreGeral >= 75) {
      nivel = 'private';
      nomeNivel = 'BKZ Private';
      cor1 = '#1a1a1a'; // Preto
      cor2 = '#2d2d2d'; // Cinza escuro
      icone = '🥇';
      descricao = 'PRIVATE';
      limiteCreditoSugerido = Math.round(rendaMedia * 12);
    } else if (scoreGeral >= 50) {
      nivel = 'premium';
      nomeNivel = 'BKZ Premium';
      cor1 = '#0B2859'; // Azul escuro
      cor2 = '#1a3a6b'; // Azul royal
      icone = '🥈';
      descricao = 'PREMIUM';
      limiteCreditoSugerido = Math.round(rendaMedia * 8);
    } else {
      nivel = 'advance';
      nomeNivel = 'BKZ Advance';
      cor1 = '#00A2DD'; // Azul claro
      cor2 = '#5BC3DF'; // Azul ciano
      icone = '🥉';
      descricao = 'ADVANCE';
      limiteCreditoSugerido = Math.round(rendaMedia * 4);
    }

    // Gerar recomendações
    const recomendacoes = [];

    if (scoreRenda < 70) {
      recomendacoes.push({
        tipo: 'renda',
        titulo: 'Aumentar renda',
        descricao: `Sua renda está ${Math.round(70 - scoreRenda)}% abaixo do ideal. Considere buscar uma promoção ou renda complementar.`,
        alvo: Math.round(10000 - rendaMedia),
        prioridade: 'alta'
      });
    }

    if (scorePatrimonio < 70) {
      recomendacoes.push({
        tipo: 'patrimonio',
        titulo: 'Aumentar patrimônio',
        descricao: `Seu patrimônio está ${Math.round(70 - scorePatrimonio)}% abaixo do ideal. Invista em ativos que gerem retorno.`,
        alvo: Math.round(500000 - patrimonio),
        prioridade: 'média'
      });
    }

    if (scoreReserva < 70) {
      recomendacoes.push({
        tipo: 'reserva',
        titulo: 'Criar reserva de emergência',
        descricao: `Sua reserva cobre apenas ${liquidezMeses.toFixed(1)} meses. Ideal é 6 meses de despesas.`,
        alvo: Math.round(50000 - reserva),
        prioridade: 'alta'
      });
    }

    if (scoreComprometimento < 70) {
      recomendacoes.push({
        tipo: 'comprometimento',
        titulo: 'Reduzir comprometimento',
        descricao: `Seu comprometimento está em ${comprometimento}%. Ideal é manter abaixo de 30%.`,
        alvo: Math.round((comprometimento - 30) * (rendaMedia / 100)),
        prioridade: 'alta'
      });
    }

    if (scoreCartoes < 70) {
      recomendacoes.push({
        tipo: 'cartoes',
        titulo: 'Melhorar uso de cartões',
        descricao: `Você está usando ${utilizacaoLimite}% do limite. Mantenha abaixo de 30% para melhor score.`,
        alvo: Math.round((utilizacaoLimite - 30) * (rendaMedia / 100)),
        prioridade: 'média'
      });
    }

    if (bancosValidados < 2) {
      recomendacoes.push({
        tipo: 'bancos',
        titulo: 'Conectar mais instituições',
        descricao: `Você tem ${bancosValidados} instituição(ões) conectada(s). Conecte mais para melhorar validação.`,
        alvo: 2 - bancosValidados,
        prioridade: 'baixa'
      });
    }

    // Ordenar recomendações por prioridade
    recomendacoes.sort((a, b) => {
      const prioridades = { alta: 0, média: 1, baixa: 2 };
      return prioridades[a.prioridade] - prioridades[b.prioridade];
    });

    return {
      nivel,
      nomeNivel,
      cor1,
      cor2,
      icone,
      descricao,
      numeroCartao,
      scoreGeral: Math.round(scoreGeral),
      scoreRenda: Math.round(scoreRenda),
      scorePatrimonio: Math.round(scorePatrimonio),
      scoreReserva: Math.round(scoreReserva),
      scoreComprometimento: Math.round(scoreComprometimento),
      scoreLiquidez: Math.round(scoreLiquidez),
      scoreCartoes: Math.round(scoreCartoes),
      scoreBancos: Math.round(scoreBancos),
      limiteCreditoSugerido,
      recomendacoes,
      detalhes: {
        renda: rendaMedia,
        patrimonio,
        reserva,
        comprometimento,
        liquidezMeses,
        indiceBKZ,
        cartoesFaturasEmDia,
        utilizacaoLimite,
        bancosValidados
      }
    };
  }, [dados]);

  return classificacao;
}