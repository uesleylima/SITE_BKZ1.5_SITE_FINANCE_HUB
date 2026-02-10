export const creditRoutesService = {
  generateRoutes: (preferences, creditData) => {
    const amount = parseFloat(preferences.amount) || 0;
    const term = parseInt(preferences.term) || 24; // Default 24 months

    // Base Calculation Helpers
    const calculateInstallment = (principal, monthlyRate, months) => {
      // PMT formula: P * i * (1+i)^n / ((1+i)^n - 1)
      const i = monthlyRate / 100;
      if (i === 0) return principal / months;
      return (principal * i * Math.pow(1 + i, months)) / (Math.pow(1 + i, months) - 1);
    };

    const routes = [];

    // --- Route 1: Menor Custo Total (Secured/Guarantee) ---
    // Lower rate, assumes user has assets to back it (or suggests it)
    const rateA = 0.89; // 0.89% p.m.
    const termA = term;
    const installmentA = calculateInstallment(amount, rateA, termA);
    const totalA = installmentA * termA;

    routes.push({
      id: 'route-a',
      name: 'Menor Custo Total',
      type: 'Com Garantia (Investimentos/Imóvel)',
      term: termA,
      rate: rateA,
      installment: installmentA,
      totalCost: totalA,
      timeToRelease: '3 a 5 dias',
      documents: ['RG/CNH', 'IR Completo', 'Matrícula Imóvel/Extrato'],
      reason: 'Esta rota utiliza seus ativos como garantia para derrubar a taxa de juros.',
      badge: 'Economia Máxima',
      highlight: true
    });

    // --- Route 2: Liberação Mais Rápida (Unsecured/Personal) ---
    // Higher rate, faster processing
    const rateB = 1.89; // 1.89% p.m.
    const termB = Math.max(12, Math.min(term, 48)); // Cap term for personal loans
    const installmentB = calculateInstallment(amount, rateB, termB);
    const totalB = installmentB * termB;

    routes.push({
      id: 'route-b',
      name: 'Liberação Rápida',
      type: 'Crédito Pessoal Premium',
      term: termB,
      rate: rateB,
      installment: installmentB,
      totalCost: totalB,
      timeToRelease: '24 horas',
      documents: ['RG/CNH', 'Extrato Bancário'],
      reason: 'Ideal para urgências. Análise simplificada baseada apenas no seu fluxo de caixa.',
      badge: 'Mais Veloz',
      highlight: false
    });

    // --- Route 3: Menor Parcela Mensal (Extended Term) ---
    // Medium rate, longer term to reduce monthly burden
    const rateC = 1.15; // 1.15% p.m.
    const termC = Math.min(term * 1.5, 120); // Extend term by 50% up to 120 months
    const installmentC = calculateInstallment(amount, rateC, termC);
    const totalC = installmentC * termC;

    routes.push({
      id: 'route-c',
      name: 'Parcela Reduzida',
      type: 'Fluxo Estendido',
      term: Math.round(termC),
      rate: rateC,
      installment: installmentC,
      totalCost: totalC,
      timeToRelease: '5 a 7 dias',
      documents: ['RG/CNH', 'IR Completo', 'Comprovante Renda'],
      reason: 'Estende o prazo para desafogar seu orçamento mensal, mantendo taxas competitivas.',
      badge: 'Fluxo Livre',
      highlight: false
    });

    return routes;
  }
};