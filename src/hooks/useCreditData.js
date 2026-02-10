
import { useMemo } from 'react';
import { useIrInteligente } from './useIrInteligente';

export function useCreditData() {
  const { profile, incomes, assets, liabilities, deductions, loading: irLoading } = useIrInteligente();

  const creditData = useMemo(() => {
    // 1. Calculate Incomes (Annual -> Monthly)
    const totalIncomeAnnual = incomes?.reduce((acc, item) => acc + (Number(item.gross_value) || 0), 0) || 0;
    const monthlyIncome = totalIncomeAnnual > 0 ? totalIncomeAnnual / 12 : 0;

    // 2. Calculate Liabilities (Debts)
    const totalLiabilities = liabilities?.reduce((acc, item) => acc + (Number(item.value_current_year) || 0), 0) || 0;
    
    // 3. Calculate Expenses (Approximation from Deductions + Heuristic if low)
    const totalDeductions = deductions?.reduce((acc, item) => acc + (Number(item.value) || 0), 0) || 0;
    // Heuristic: If we have deductions, use them. If not, assume 50% of income as expenses for basic scenario
    let monthlyExpenses = totalDeductions > 0 ? totalDeductions / 12 : monthlyIncome * 0.5;
    
    // 4. Categorize Assets
    const propertyAssets = assets?.filter(a => 
      a.description?.toLowerCase().includes('imóvel') || 
      a.description?.toLowerCase().includes('casa') || 
      a.description?.toLowerCase().includes('apartamento') ||
      a.code?.toString().startsWith('1') // Standard IR code for properties often starts with 1 in some systems, logic preserved
    ) || [];

    const investmentAssets = assets?.filter(a => 
      !propertyAssets.includes(a) && (
        a.description?.toLowerCase().includes('investimento') || 
        a.description?.toLowerCase().includes('aplicação') ||
        a.description?.toLowerCase().includes('ação') ||
        a.description?.toLowerCase().includes('fundo')
      )
    ) || [];

    const totalProperties = propertyAssets.reduce((acc, item) => acc + (Number(item.value_current_year) || 0), 0);
    const totalInvestments = investmentAssets.reduce((acc, item) => acc + (Number(item.value_current_year) || 0), 0);
    const totalPatrimony = (assets?.reduce((acc, item) => acc + (Number(item.value_current_year) || 0), 0) || 0);

    // 5. Calculate Margins and DTI
    // DTI (Debt-to-Income): Monthly debt service / Monthly Income. 
    // Since we only have total liabilities, we assume 3% monthly service on total debt stock as a proxy
    const estimatedMonthlyDebtService = totalLiabilities * 0.03; 
    const currentDti = monthlyIncome > 0 ? (estimatedMonthlyDebtService / monthlyIncome) * 100 : 0;
    
    // Net Margin
    const netMargin = monthlyIncome - monthlyExpenses - estimatedMonthlyDebtService;

    // 6. Identify Missing Data - Updated to match new CTA service IDs
    const missingData = [];
    if (!incomes || incomes.length === 0) missingData.push({ id: 'incomes', label: 'Rendimentos' });
    if (!liabilities) missingData.push({ id: 'debts', label: 'Dívidas' });
    if (!assets || assets.length === 0) missingData.push({ id: 'investments', label: 'Investimentos/Bens' });
    
    // Check for negative cash flow as a data quality issue
    if (netMargin < 0) missingData.push({ id: 'finances', label: 'Finanças Pessoais' });

    return {
      profile,
      finances: {
        monthlyIncome,
        monthlyExpenses,
        totalDebts: totalLiabilities,
        netMargin,
        currentDti,
        estimatedMonthlyDebtService
      },
      investments: {
        total: totalInvestments,
        items: investmentAssets
      },
      properties: {
        total: totalProperties,
        items: propertyAssets
      },
      totalPatrimony,
      missingData,
      hasCompleteData: incomes?.length > 0 && assets?.length > 0 && liabilities
    };
  }, [profile, incomes, assets, liabilities, deductions]);

  return { ...creditData, loading: irLoading };
}
