
export const formatCurrencyInput = (value) => {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number' && isNaN(value)) return '';

  try {
    if (typeof value === 'number') {
      return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(value);
    }

    const stringValue = String(value);
    const numericValue = stringValue.replace(/\D/g, '');
    
    if (!numericValue) return '';

    const amount = parseFloat(numericValue) / 100;

    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  } catch (err) {
    console.error("Error formatting currency:", err);
    return '';
  }
};

export const parseCurrencyInput = (formattedValue) => {
  if (formattedValue === null || formattedValue === undefined) return 0;
  if (typeof formattedValue === 'number') return isNaN(formattedValue) ? 0 : formattedValue;
  
  try {
    const strVal = String(formattedValue);
    const cleanValue = strVal.replace(/[R$\s.]/g, '').replace(',', '.');
    return parseFloat(cleanValue) || 0;
  } catch (err) {
    console.error("Error parsing currency:", err);
    return 0;
  }
};

export const formatBRL = (value) => {
    if (value === null || value === undefined) return 'R$ 0,00';
    try {
        const num = typeof value === 'string' ? parseFloat(value) : value;
        if (isNaN(num)) return 'R$ 0,00';
        
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(num);
    } catch (err) {
        return 'R$ 0,00';
    }
}

export const formatarMoedaBRL = (value) => {
  if (value === null || value === undefined) return 'R$ 0,00';
  
  try {
    const numberValue = typeof value === 'string' ? parseFloat(value) : value;
    
    if (isNaN(numberValue)) return 'R$ 0,00';

    // Handle large numbers with abbreviations if needed in future, 
    // for now using standard full formatting as requested for reconciliation precision.
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(numberValue);
  } catch (error) {
    console.error('Error in formatarMoedaBRL:', error);
    return 'R$ 0,00';
  }
};
