
/**
 * Formats a numeric value into BRL currency string (e.g., 1234.56 -> "R$ 1.234,56")
 */
export const formatCurrency = (value) => {
  if (value === null || value === undefined || value === '') return 'R$ 0,00';
  
  // Ensure value is a number
  const numericValue = typeof value === 'string' ? parseFloat(value) : value;
  
  if (isNaN(numericValue)) return 'R$ 0,00';

  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(numericValue);
};

/**
 * Parses a BRL formatted string back to a float (e.g., "R$ 1.234,56" -> 1234.56)
 */
export const parseCurrency = (valueStr) => {
  if (!valueStr) return 0;
  if (typeof valueStr === 'number') return valueStr;

  // Remove currency symbol, spaces, and dots (thousand separators)
  // Keep comma, minus sign and digits
  const cleanStr = valueStr.replace(/[^\d,-]/g, ''); // "1234,56"
  
  if (!cleanStr) return 0;

  // Replace comma with dot for JS float parsing
  const dotStr = cleanStr.replace(',', '.');
  
  const parsed = parseFloat(dotStr);
  return isNaN(parsed) ? 0 : parsed;
};

/**
 * Applies currency mask to input value (e.g., "123456" -> "R$ 1.234,56")
 * Useful for onChange handlers in inputs
 */
export const maskCurrencyInput = (value) => {
  if (!value) return '';

  // Remove all non-digits
  const onlyDigits = String(value).replace(/\D/g, '');
  
  if (!onlyDigits) return '';

  // Convert to number and divide by 100 to get cents
  const numericValue = parseFloat(onlyDigits) / 100;

  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(numericValue);
};

/**
 * Sums multiple currency values (can be numbers or currency strings)
 * @param {Array<number|string>} values
 * @returns {number}
 */
export const sumCurrencies = (values) => {
  if (!Array.isArray(values)) return 0;
  
  return values.reduce((acc, curr) => {
    const val = typeof curr === 'string' ? parseCurrency(curr) : (curr || 0);
    return acc + val;
  }, 0);
};

// Aliases for compatibility if needed elsewhere
export const formatBRL = formatCurrency;
export const parseBRL = parseCurrency;
export const applyMoneyMask = maskCurrencyInput;
