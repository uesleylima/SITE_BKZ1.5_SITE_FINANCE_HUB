/**
 * Utility to check investment opportunity compatibility with user profile
 */

export const checkCompatibility = (opportunity, userProfile) => {
  if (!opportunity || !userProfile) {
    return {
      status: 'Indefinido',
      color: 'bg-slate-500',
      textColor: 'text-slate-500',
      explanation: 'Dados insuficientes para análise.'
    };
  }

  const risk = Number(opportunity.risk) || 50;
  const liquidity = Number(opportunity.liquidity) || 50;
  const profile = userProfile.risk_profile || 'Moderado';
  const conviction = opportunity.conviction_level || 'Média';

  // Rules based on Profile
  if (profile === 'Conservador') {
    // Não compatível
    if (risk > 65 || liquidity < 30 || conviction === 'Baixa') {
      return {
        status: 'Não compatível',
        color: 'bg-[#e74c3c]', // Red
        textColor: 'text-[#e74c3c]',
        explanation: 'Risco muito elevado ou liquidez insuficiente para perfil Conservador.'
      };
    }
    // Atenção
    if (risk > 50 || liquidity < 50) {
      return {
        status: 'Atenção',
        color: 'bg-[#f39c12]', // Orange
        textColor: 'text-[#f39c12]',
        explanation: 'Risco moderado exige cautela para perfil Conservador.'
      };
    }
    // Compatível
    return {
      status: 'Compatível',
      color: 'bg-[#2ecc71]', // Green
      textColor: 'text-[#2ecc71]',
      explanation: 'Alinhado com perfil Conservador.'
    };
  }

  if (profile === 'Moderado') {
    // Não compatível
    if (risk > 80 || liquidity < 20) {
      return {
        status: 'Não compatível',
        color: 'bg-[#e74c3c]',
        textColor: 'text-[#e74c3c]',
        explanation: 'Risco excessivo mesmo para perfil Moderado.'
      };
    }
    // Atenção
    if (risk > 70 || liquidity < 40) {
      return {
        status: 'Atenção',
        color: 'bg-[#f39c12]',
        textColor: 'text-[#f39c12]',
        explanation: 'Risco ou liquidez exigem atenção para perfil Moderado.'
      };
    }
    // Compatível
    return {
      status: 'Compatível',
      color: 'bg-[#2ecc71]',
      textColor: 'text-[#2ecc71]',
      explanation: 'Alinhado com perfil Moderado.'
    };
  }

  if (profile === 'Arrojado') {
    // Não compatível
    if (liquidity < 10) {
      return {
        status: 'Não compatível',
        color: 'bg-[#e74c3c]',
        textColor: 'text-[#e74c3c]',
        explanation: 'Liquidez extremamente baixa.'
      };
    }
    // Atenção
    if (liquidity < 20) {
      return {
        status: 'Atenção',
        color: 'bg-[#f39c12]',
        textColor: 'text-[#f39c12]',
        explanation: 'Baixa liquidez, verifique horizonte de investimento.'
      };
    }
    // Compatível
    return {
      status: 'Compatível',
      color: 'bg-[#2ecc71]',
      textColor: 'text-[#2ecc71]',
      explanation: 'Alinhado com perfil Arrojado.'
    };
  }

  // Fallback
  return {
    status: 'Análise Pendente',
    color: 'bg-slate-500',
    textColor: 'text-slate-500',
    explanation: 'Perfil não reconhecido.'
  };
};