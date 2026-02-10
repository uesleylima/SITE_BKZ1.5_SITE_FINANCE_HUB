
import { IR_MODULES } from '@/config/irModuleCatalog';
import { IR_CARD_COVERAGE, getCardCoverage } from '@/config/irCardCoverage';

/**
 * Calculates completeness percentage (0-100) for a specific module
 * based on available data.
 */
export const calculateModuleCompleteness = (moduleKey, data = {}) => {
  // Extract data sections with defaults
  const { 
    assets = [], 
    dependents = [], 
    incomes = [], 
    deductions = [], 
    liabilities = [], 
    user = null,
    profile = null
  } = data;

  let score = 0;
  let status = 'not_detected'; // not_detected, partial, complete

  switch (moduleKey) {
    case 'declarante':
      // Check user profile data
      if (user) {
        score += 20; // Has user
        if (profile) score += 30; // Has profile record
        // Mock checks for essential fields usually in profile or dados_pessoais
        if (user.full_name || user.email) score += 50; 
      }
      break;

    case 'dependente':
      if (dependents.length > 0) {
        score = 100;
      }
      break;
      
    case 'alimentando':
      // Usually distinguished by type in dependents table or specific deduction
      const hasAlimentando = dependents.some(d => d.relationship === 'Alimentando') || 
                            deductions.some(d => d.category === 'alimony');
      if (hasAlimentando) score = 100;
      break;

    case 'rend_tributavel_pj':
      const hasPJ = incomes.some(i => i.income_type === 'salary' || i.income_type === 'pension' || i.income_type === 'pro_labore');
      if (hasPJ) score = 100;
      break;

    case 'rend_tributavel_pf':
      const hasPF = incomes.some(i => i.income_type === 'rent' || i.income_type === 'freelance');
      if (hasPF) score = 100;
      break;
    
    case 'rend_isento':
      const hasIsento = incomes.some(i => i.income_type === 'savings' || i.income_type === 'dividend' || i.income_type === 'donation');
      if (hasIsento) score = 100;
      break;

    case 'rend_exclusivo':
      const hasExclusivo = incomes.some(i => i.income_type === '13th_salary' || i.income_type === 'financial_application');
      if (hasExclusivo) score = 100;
      break;

    case 'rend_exterior':
      const hasExt = assets.some(a => a.location_country && a.location_country !== 'BR') || 
                    incomes.some(i => i.source_country && i.source_country !== 'BR');
      if (hasExt) score = 100;
      break;

    case 'ganho_capital':
      // Harder to detect without explicit events, check for specific income type
      const hasCapGain = incomes.some(i => i.income_type === 'capital_gain');
      if (hasCapGain) score = 100;
      break;

    case 'renda_variavel':
      const hasVar = assets.some(a => a.code === '31' || a.code === '47' || a.description?.toLowerCase().includes('ações'));
      if (hasVar) score = 100;
      break;

    case 'atividade_rural':
       const hasRural = incomes.some(i => i.income_type === 'rural');
       if (hasRural) score = 100;
       break;

    case 'pagamento_deducao':
       if (deductions.length > 0) score = 100;
       break;

    case 'doacao':
       const hasDonation = deductions.some(d => d.category === 'donation');
       if (hasDonation) score = 100;
       break;

    case 'bem_direito':
       if (assets.length > 0) score = 100;
       break;

    case 'divida_onus':
       if (liabilities.length > 0) score = 100;
       break;

    case 'restituicao':
       // Check if banking info exists in profile
       if (profile && profile.bank_info) score = 100;
       else if (profile) score = 20; // Profile exists but no bank info confirmed
       break;
      
    default:
      score = 0;
  }

  // Determine status label
  if (score >= 80) status = 'Completo';
  else if (score > 0) status = 'Parcial';
  else status = 'Não detectado';

  return { percentage: score, status };
};

/**
 * Calculates weighted completeness for a card (group of modules)
 */
export const calculateCardCompleteness = (cardId, data) => {
  const modules = getCardCoverage(cardId);
  if (!modules.length) return { percentage: 0, status: 'Vazio', details: [] };

  let totalWeight = 0;
  let weightedScore = 0;
  const details = [];

  modules.forEach(mod => {
    const result = calculateModuleCompleteness(mod.key, data);
    
    // Add logic: if data exists for a category, but this specific module is empty, 
    // it might just mean the user doesn't HAVE that type (e.g. no rural activity).
    // So "completeness" is tricky. Here we treat "completeness" as "Data Collected".
    
    // To make it more "progress-like":
    // If we detected it, we count the score. 
    // If not detected, but it's essential (weight > 8), it pulls score down slightly or just stays 0.
    
    weightedScore += result.percentage * mod.weight;
    totalWeight += mod.weight;

    details.push({
      ...mod,
      result
    });
  });

  const finalPercentage = totalWeight > 0 ? Math.round(weightedScore / totalWeight) : 0;
  
  let statusLabel = 'Iniciado';
  if (finalPercentage === 0) statusLabel = 'Pendente';
  if (finalPercentage > 0 && finalPercentage < 50) statusLabel = 'Em Progresso';
  if (finalPercentage >= 50 && finalPercentage < 90) statusLabel = 'Revisar';
  if (finalPercentage >= 90) statusLabel = 'Completo';

  return {
    percentage: finalPercentage,
    status: statusLabel,
    details
  };
};

/**
 * Calculates completeness for all defined cards.
 */
export const calculateAllCardsCompleteness = (data) => {
  const results = {};
  Object.keys(IR_CARD_COVERAGE).forEach(cardId => {
    results[cardId] = calculateCardCompleteness(cardId, data);
  });
  return results;
};

export const getMissingModules = (cardId, data) => {
  const completeness = calculateCardCompleteness(cardId, data);
  return completeness.details.filter(d => d.result.percentage === 0);
};

export const getCompleteModules = (cardId, data) => {
  const completeness = calculateCardCompleteness(cardId, data);
  return completeness.details.filter(d => d.result.percentage === 100);
};
