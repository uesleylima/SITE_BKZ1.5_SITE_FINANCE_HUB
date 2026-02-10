
// DEPRECATED: This hook is no longer used as the data has been consolidated into useEntendendoVoce / useIntegracaoJornadas
// The table 'entendendo_despesas' no longer exists.
// Please use useIntegracaoJornadas or understandingYouService instead.

export const useEntendendoDespesas = () => {
  console.warn('useEntendendoDespesas is deprecated. Please use useIntegracaoJornadas.');
  return { 
    data: null, 
    loading: false, 
    error: 'Deprecated: consolidated into entendendo_voce', 
    refetch: () => {} 
  };
};
