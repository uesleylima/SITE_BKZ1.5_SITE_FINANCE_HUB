// Brackets based on 2024 IRPF Monthly Table * 12 for Annual Approximation
// Values are approximate for simulation purposes
const IR_RATES_2024 = [
  { max: 2826.65, rate: 0, deduction: 0 }, // Up to 2826.65 (2 salaries range approx in 2024 updates)
  // Actually, let's use the exact 2024 table (Feb 2024 update)
  // Up to 2.259,20: 0%
  // 2.259,21 to 2.826,65: 7,5% (Ded 169,44)
  // 2.826,66 to 3.751,05: 15% (Ded 381,44)
  // 3.751,06 to 4.664,68: 22,5% (Ded 662,77)
  // Above 4.664,68: 27,5% (Ded 896,00)
];

// Annualized (x12)
const ANNUAL_BRACKETS = [
    { limit: 2259.20 * 12, rate: 0, deduction: 0 },
    { limit: 2826.65 * 12, rate: 0.075, deduction: 169.44 * 12 },
    { limit: 3751.05 * 12, rate: 0.15, deduction: 381.44 * 12 },
    { limit: 4664.68 * 12, rate: 0.225, deduction: 662.77 * 12 },
    { limit: Infinity, rate: 0.275, deduction: 896.00 * 12 }
];

export const irSimulatorService = {
  calculateIR(annualTaxableIncome) {
    // Find the correct bracket without looping if possible, or simple find
    const bracket = ANNUAL_BRACKETS.find(b => annualTaxableIncome <= b.limit) || ANNUAL_BRACKETS[ANNUAL_BRACKETS.length - 1];
    
    const taxDue = Math.max(0, (annualTaxableIncome * bracket.rate) - bracket.deduction);
    const effectiveRate = annualTaxableIncome > 0 ? taxDue / annualTaxableIncome : 0;

    return { taxDue, effectiveRate };
  },

  calculateScenario(data, scenarioType) {
    const { totalIncome = 0, officialDeductions = 0, taxRetained = 0 } = data;
    let finalDeductions = 0;
    let recommendation = "";

    // Specific rules from Task 6
    if (scenarioType === 'base') {
        finalDeductions = officialDeductions;
        recommendation = "Cenário base utilizando apenas suas despesas comprovadas.";
    } else if (scenarioType === 'optimized') {
        // "use max of totalDeductions or 12% of income up to 16754"
        // Interpreted as: Max(Real, Min(20% of Income, 16754)) - assuming Simplified logic (20%)
        // If literal 12%: Math.min(totalIncome * 0.12, 16754.34)
        // We will use 20% as that's the legal 'Simplified' value which matches the 16754 cap context
        const simplifiedValue = Math.min(totalIncome * 0.20, 16754.34);
        finalDeductions = Math.max(officialDeductions, simplifiedValue);
        recommendation = "Compara suas despesas com o Desconto Simplificado para escolher o melhor.";
    } else if (scenarioType === 'conservative') {
        // "use 50% of totalDeductions" - Literal instruction
        finalDeductions = officialDeductions * 0.5;
        recommendation = "Cenário conservador considerando apenas metade das deduções (Risco de Malha Fina).";
    }

    const calculationBase = Math.max(0, totalIncome - finalDeductions);
    const { taxDue, effectiveRate } = this.calculateIR(calculationBase);
    const balance = taxDue - taxRetained;

    return {
        type: scenarioType,
        totalIncome,
        totalDeductions: finalDeductions,
        calculationBase,
        irDue: taxDue,
        taxRetained,
        balance,
        effectiveRate,
        recommendation
    };
  },

  calculateAllScenarios(data) {
    try {
        const base = this.calculateScenario(data, 'base');
        const optimized = this.calculateScenario(data, 'optimized');
        const conservative = this.calculateScenario(data, 'conservative');

        return {
            success: true,
            scenarios: { base, optimized, conservative }
        };
    } catch (error) {
        console.error("Error calculating scenarios:", error);
        return { success: false, error: error.message };
    }
  },

  exportSimulation(scenarios) {
      return {
          timestamp: new Date().toISOString(),
          scenarios
      };
  }
};