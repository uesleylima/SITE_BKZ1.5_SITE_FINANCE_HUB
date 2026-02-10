export const tokenValidator = {
  /**
   * Validates the format and length of a Pipedrive API token
   * @param {string} token - The API token to validate
   * @returns {Object} - { isValid: boolean, error: string|null }
   */
  validateToken(token) {
    if (!token) {
      return { isValid: false, error: 'O token não pode estar vazio.' };
    }

    const sanitized = this.sanitizeToken(token);

    if (!this.isValidLength(sanitized)) {
      return { isValid: false, error: 'O token deve ter exatamente 40 caracteres.' };
    }

    if (!this.isValidCharacters(sanitized)) {
      return { isValid: false, error: 'O token deve conter apenas caracteres hexadecimais (0-9, a-f).' };
    }

    // Basic heuristic check - usually pipedrive tokens don't start with many zeros
    // This is just a basic sanity check, not a strict rule from Pipedrive docs but good for catching obvious bad inputs
    
    return { isValid: true, error: null };
  },

  isValidLength(token) {
    return token.length === 40;
  },

  isValidCharacters(token) {
    const hexRegex = /^[0-9a-fA-F]+$/;
    return hexRegex.test(token);
  },

  sanitizeToken(token) {
    return token.trim();
  },

  maskToken(token) {
    if (!token || token.length < 8) return '********';
    return `${token.substring(0, 4)}...${token.substring(token.length - 4)}`;
  }
};