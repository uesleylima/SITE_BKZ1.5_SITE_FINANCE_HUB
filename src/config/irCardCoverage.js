
import { IR_MODULES, getModuleByKey } from './irModuleCatalog';

// Mapping cards to modules
// Using 'patrimonio', 'dependentes', 'medica', 'bancaria' as keys based on IrImportationStep logic
export const IR_CARD_COVERAGE = {
  patrimonio: {
    title: 'Patrimônio & Investimentos',
    modules: ['bem_direito', 'divida_onus', 'rend_isento', 'rend_exclusivo', 'renda_variavel', 'ganho_capital', 'rend_exterior'],
    description: 'Bens, direitos, dívidas e resultados de investimentos.'
  },
  dependentes: {
    title: 'Identificação & Família',
    modules: ['declarante', 'dependente', 'alimentando'],
    description: 'Dados pessoais e estrutura familiar.'
  },
  medica: {
    title: 'Deduções Legais (Saúde/Educação)',
    modules: ['pagamento_deducao', 'doacao'],
    description: 'Despesas dedutíveis para reduzir o imposto.'
  },
  bancaria: {
    title: 'Movimentação & Renda',
    modules: ['rend_tributavel_pj', 'rend_tributavel_pf', 'atividade_rural', 'restituicao'],
    description: 'Receitas salariais, aluguéis e dados bancários.'
  }
};

export const getCardCoverage = (cardId) => {
  const coverage = IR_CARD_COVERAGE[cardId];
  if (!coverage) return [];

  return coverage.modules.map(moduleKey => {
    const module = getModuleByKey(moduleKey);
    return module || { key: moduleKey, title: 'Unknown', weight: 0 };
  });
};

export const getCardTotalWeight = (cardId) => {
  const modules = getCardCoverage(cardId);
  return modules.reduce((acc, m) => acc + (m.weight || 0), 0);
};

export const getCardAverageWeight = (cardId) => {
  const modules = getCardCoverage(cardId);
  if (modules.length === 0) return 0;
  return getCardTotalWeight(cardId) / modules.length;
};
