export const montarResumoConsolidado = ({
  patrimonioTotal = 0,
  investimentos = 0,
  liquidez = 0,
  imoveis = 0,
  negocios = 0,
  rendaTotalEstimada = 0
}) => {
  return {
    patrimonioTotal: Number(patrimonioTotal) || 0,
    investimentos: Number(investimentos) || 0,
    liquidez: Number(liquidez) || 0,
    imoveis: Number(imoveis) || 0,
    negocios: Number(negocios) || 0,
    rendaTotalEstimada: Number(rendaTotalEstimada) || 0,
    updatedAt: new Date().toISOString()
  };
};

export const salvarResumoConsolidado = (data) => {
  try {
    const resumo = montarResumoConsolidado(data);
    localStorage.setItem('bkz:resumoConsolidado', JSON.stringify(resumo));
    // Dispatch event for cross-tab or same-page sync
    window.dispatchEvent(new Event('storage'));
    return true;
  } catch (error) {
    console.error('Erro ao salvar resumo consolidado:', error);
    return false;
  }
};

export const lerResumoConsolidado = () => {
  try {
    const data = localStorage.getItem('bkz:resumoConsolidado');
    if (!data) return null;
    return JSON.parse(data);
  } catch (error) {
    console.error('Erro ao ler resumo consolidado:', error);
    return null;
  }
};