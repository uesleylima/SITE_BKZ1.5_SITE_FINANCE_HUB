export const BANK_SUGGESTIONS = {
  'Banco': [
    'Itaú', 'Bradesco', 'Santander', 'Caixa', 'Banco do Brasil', 
    'Nubank', 'Inter', 'C6 Bank', 'BTG Pactual Banking', 'Safra', 'Citi'
  ],
  'Corretora': [
    'XP Investimentos', 'BTG Pactual Digital', 'Rico', 'Clear', 
    'Ágora', 'NuInvest', 'Órama', 'Genial', 'Guide', 'Empiricus'
  ],
  'Cooperativa': [
    'Sicredi', 'Sicoob', 'Unicred', 'Cresol', 'Ailos', 'Viacredi'
  ],
  'Fintech': [
    'PicPay', 'Mercado Pago', 'PagBank', 'RecargaPay', '99Pay', 'Wise', 'Nomad'
  ]
};

export const getSuggestions = (type) => {
  if (!type || typeof type !== 'string') return [];
  return BANK_SUGGESTIONS[type] || [];
};