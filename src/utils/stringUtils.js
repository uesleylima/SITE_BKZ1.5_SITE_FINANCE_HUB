
/**
 * Utility functions for safe string manipulation to avoid "replace is not a function" errors.
 */

/**
 * Checks if a value is a valid string (not null, not undefined, type is string).
 * @param {any} value - The value to check.
 * @returns {boolean} - True if value is a string.
 */
export const isValidString = (value) => {
  return typeof value === 'string';
};

/**
 * Safely executes String.prototype.replace().
 * If the value is not a string, returns the value as is (or empty string if null/undefined).
 * @param {any} value - The value to perform replace on.
 * @param {string|RegExp} pattern - The pattern to replace.
 * @param {string|Function} replacement - The replacement.
 * @returns {string} - The result string or original value.
 */
export const safeReplace = (value, pattern, replacement) => {
  if (!isValidString(value)) {
    return value || '';
  }
  return value.replace(pattern, replacement);
};

/**
 * Safely trims a value if it is a string.
 * @param {any} value 
 * @returns {string}
 */
export const safeTrim = (value) => {
  if (!isValidString(value)) return '';
  return value.trim();
};

/**
 * Safely converts to lowercase.
 * @param {any} value 
 * @returns {string}
 */
export const safeLowerCase = (value) => {
  if (!isValidString(value)) return '';
  return value.toLowerCase();
};
