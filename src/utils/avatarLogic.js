/**
 * Pure logic to determine Avatar profile based on user data.
 * Does NOT perform database operations.
 * 
 * @param {Object} data - The aggregated user data { personal, family, goals, finance, investor, pains }
 * @returns {Object} The generated avatar profile
 */
export const generateAvatar = (data) => {
  const { personal, family, goals, finance, investor, pains } = data;

  // 1. Classification
  let classificacao = 'Iniciante';
  const exp = (investor.experiencia || '').toLowerCase();
  const jaInveste = investor.ja_investe === true || String(investor.ja_investe) === 'true';
  
  if (exp.includes('avançado') || exp.includes('expert')) {
    classificacao = 'Avançado';
  } else if (exp.includes('intermediário') || exp.includes('algum conhecimento') || jaInveste) {
    classificacao = 'Intermediário';
  }

  // 2. Avatar Name Logic
  let avatarName = "Explorador Financeiro";
  const risk = (investor.perfil_risco || 'moderado').toLowerCase();
  const dividas = finance.dividas || '';
  const hasDebt = dividas && dividas !== 'Não' && dividas !== 'Nenhuma';
  const mainGoal = (goals.objetivo_principal || '').toLowerCase();
  const emotionalDriver = (goals.por_que_importante || '').toLowerCase();
  const idade = Number(personal.idade) || 30;

  if (hasDebt) {
    avatarName = "Reestruturador Resiliente";
  } else if (risk.includes('conservador')) {
    if (mainGoal.includes('aposentadoria') || mainGoal.includes('segurança') || emotionalDriver.includes('medo')) {
      avatarName = "Guardião do Legado";
    } else {
      avatarName = "Construtor Cauteloso";
    }
  } else if (risk.includes('moderado')) {
    if (family.tem_filhos) {
      avatarName = "Planejador Familiar";
    } else if (personal.tipo_trabalho === 'Empresário') {
       avatarName = "Empreendedor Estrategista";
    } else {
      avatarName = "Estrategista em Ascensão";
    }
  } else if (risk.includes('arrojado') || risk.includes('agressivo')) {
    if (idade < 35) {
        avatarName = "Visionário Ousado";
    } else {
        avatarName = "Investidor Dinâmico";
    }
  }

  // 3. Recommendations Logic
  let recShort = "Organize seu fluxo de caixa mensal e corte gastos supérfluos.";
  let recMed = "Estude sobre Fundos Imobiliários e ETFs para diversificação passiva.";
  let recLong = "Foque no acúmulo de patrimônio via juros compostos com aportes constantes.";

  // Short Term
  if (finance.tem_reserva_emergencia === false || String(finance.tem_reserva_emergencia) === 'false') {
    recShort = "URGENTE: Construa sua Reserva de Emergência (3 a 6 meses do custo de vida) em liquidez diária (Tesouro Selic/CDB 100% CDI).";
  } else if (hasDebt) {
    recShort = "Priorize a quitação das dívidas mais caras. Use o 13º ou receitas extras para amortizar o principal.";
  } else {
    recShort = "Seu curto prazo está seguro. Otimize a rentabilidade da reserva se possível, mas mantenha a liquidez.";
  }

  // Medium Term
  if (goals.prazo_anos === 'Curto (até 2 anos)') {
    recMed = "Como seu objetivo é curto, evite volatilidade. Foque em Renda Fixa Pós-fixada ou IPCA+ de curto prazo.";
  } else if (family.tem_filhos) {
    recMed = "Planeje o futuro dos filhos (escola/faculdade) com Tesouro Educa+ ou previdência privada de baixas taxas.";
  } else if (personal.tipo_trabalho?.includes('Autônomo') || personal.tipo_trabalho?.includes('PJ')) {
    recMed = "Como autônomo, sua renda pode variar. Aumente sua reserva para 12 meses e invista em ativos geradores de renda (FIIs).";
  } else {
    recMed = "Diversifique em classes descorrelacionadas (FIIs, Ações de Valor) para proteger seu poder de compra.";
  }

  // Long Term
  if (classificacao === 'Avançado') {
    recLong = "Sofistique a carteira com exposição internacional (Dólar/BDRs) e considere small caps para potencialização.";
  } else if (risk.includes('conservador')) {
    recLong = "Mantenha a constância em títulos IPCA+ longos (Tesouro IPCA+ 2035/2045) para garantir aposentadoria acima da inflação.";
  } else if (goals.objetivo_principal?.includes('Liberdade')) {
    recLong = "Foque na 'Regra dos 4%'. Acumule ativos até que seus rendimentos cubram 100% do custo de vida.";
  }

  // 4. Tracks (Trilhas)
  const trilhas = [];
  if (classificacao === 'Iniciante') trilhas.push("Fundamentos do Investimento");
  if (hasDebt || !finance.tem_reserva_emergencia) trilhas.push("Saúde Financeira Básica");
  if (risk.includes('arrojado')) trilhas.push("Renda Variável & Ações");
  if (goals.objetivo_principal?.includes('Imóvel')) trilhas.push("Planejamento de Grandes Compras");
  if (family.tem_filhos) trilhas.push("Finanças para Família");
  if (personal.tipo_trabalho === 'Empresário') trilhas.push("Finanças para Empreendedores");
  trilhas.push("Mentalidade de Riqueza");

  return {
    nome_avatar: avatarName,
    classificacao,
    recomendacao_curto_prazo: recShort,
    recomendacao_medio_prazo: recMed,
    recomendacao_longo_prazo: recLong,
    trilhas_recomendadas: trilhas
  };
};