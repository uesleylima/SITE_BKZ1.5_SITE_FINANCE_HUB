export const CREDIT_CTA_ROUTES = {
  entendendoVoce: '/jornada-r1/entendendo-voce',
  investimentosR1: '/jornada-r1/investimentos',
  financasPessoais: '/financas/dashboard' // Mapped to existing App.jsx route
};

export function getMissingDataRoute(dataType) {
  switch (dataType) {
    case 'incomes':
    case 'profession':
    case 'dependents':
    case 'contractType':
      return CREDIT_CTA_ROUTES.entendendoVoce;

    case 'investments':
    case 'properties':
    case 'business':
    case 'assets': // Handling generic assets id
      return CREDIT_CTA_ROUTES.investimentosR1;

    case 'finances':
    case 'monthlyIncome':
    case 'monthlyExpenses':
    case 'currentDebts':
    case 'debts': // Handling generic debts id
    case 'cashFlow':
      return CREDIT_CTA_ROUTES.financasPessoais;

    default:
      return CREDIT_CTA_ROUTES.financasPessoais;
  }
}