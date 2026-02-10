import { CATEGORIAS_RECEITAS, CATEGORIAS_GASTOS } from './financasConstants';

export const formatarMoeda = (valor) => {
  if (typeof valor !== 'number') return 'R$ 0,00';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(valor);
};

export const calculateGeracaoCaixa = (totalReceitas, totalGastos) => {
    const valor = (totalReceitas || 0) - (totalGastos || 0);
    const percentual = (totalReceitas > 0) ? (valor / totalReceitas) * 100 : 0;
    return { valor, percentual };
};

export const calcularTotalPorCategoria = (dados, categoriaId) => {
  if (!dados || !dados[categoriaId]) return 0;
  
  const categoria = dados[categoriaId];
  
  // Sum standard subcategories (values are numbers)
  const totalPadrao = Object.values(categoria)
    .filter(v => typeof v === 'number')
    .reduce((a, b) => a + b, 0);
  
  // Sum custom items (array of objects with 'valor')
  // Check both naming conventions to be safe
  const customItems = dados[`${categoriaId}_customizadas`] || dados[`${categoriaId}_customizados`] || [];
  
  const totalCustom = customItems.reduce((a, b) => a + (Number(b.valor) || 0), 0);
  
  return totalPadrao + totalCustom;
};

export const calcularTotalReceitas = (receitas) => {
  if (!receitas) return 0;
  return Object.keys(CATEGORIAS_RECEITAS).reduce((acc, catId) => {
    return acc + calcularTotalPorCategoria(receitas, catId);
  }, 0);
};

export const calcularTotalGastos = (gastos) => {
  if (!gastos) return 0;
  return Object.keys(CATEGORIAS_GASTOS).reduce((acc, catId) => {
    return acc + calcularTotalPorCategoria(gastos, catId);
  }, 0);
};

export const calcularBreakdownReceitas = (receitas) => {
  if (!receitas) return {};
  
  const breakdown = {};
  Object.keys(CATEGORIAS_RECEITAS).forEach(catId => {
    breakdown[catId] = calcularTotalPorCategoria(receitas, catId);
  });
  breakdown.total = Object.values(breakdown).reduce((a, b) => a + b, 0);
  
  return breakdown;
};

export const calcularBreakdownGastos = (gastos) => {
  if (!gastos) return {};
  
  const breakdown = {};
  Object.keys(CATEGORIAS_GASTOS).forEach(catId => {
    breakdown[catId] = calcularTotalPorCategoria(gastos, catId);
  });
  breakdown.total = Object.values(breakdown).reduce((a, b) => a + b, 0);
  
  return breakdown;
};

export const calcularGeracaoCaixa = (receitas, gastos) => {
  return (receitas || 0) - (gastos || 0);
};

export const calcularPercentualGeracaoCaixa = (receitas, gastos) => {
  if (!receitas || receitas <= 0) return 0;
  const geracao = calcularGeracaoCaixa(receitas, gastos);
  return (geracao / receitas) * 100;
};

export const calcularTaxaPoupanca = (geracaoCaixa, totalReceitas) => {
  if (!totalReceitas || totalReceitas <= 0) return 0;
  return (geracaoCaixa / totalReceitas) * 100;
};

export const calcularIndiceGastos = (totalGastos, totalReceitas) => {
  if (!totalReceitas || totalReceitas <= 0) return 0;
  return (totalGastos / totalReceitas) * 100;
};

export const calcularMargemSeguranca = (geracaoCaixa, totalReceitas) => {
  if (!totalReceitas || totalReceitas <= 0) return 0;
  return (geracaoCaixa / totalReceitas) * 100;
};

export const calcularIndiceGastosFinanceiros = (gastosFinanceiros, totalReceitas) => {
  if (!totalReceitas || totalReceitas <= 0) return 0;
  return (gastosFinanceiros / totalReceitas) * 100;
};

export const calcularIndiceUrgencia = (gastosUrgencia, totalReceitas) => {
  if (!totalReceitas || totalReceitas <= 0) return 0;
  return (gastosUrgencia / totalReceitas) * 100;
};