/**
 * Service responsible for validating Pipedrive credentials format
 */
export const validadorApiKey = {
  /**
   * Validates the format of the Pipedrive API Key
   * @param {string} apiKey 
   * @returns {Object} { valido: boolean, erro: string|null }
   */
  validarApiKey(apiKey) {
    if (!apiKey) {
      return { valido: false, erro: 'A API Key é obrigatória.' };
    }

    const key = apiKey.trim();

    // 1. Check for empty string
    if (key.length === 0) {
      return { valido: false, erro: 'A API Key não pode estar vazia.' };
    }

    // 2. Check for minimum length (Pipedrive keys are usually 40 chars, but we allow 10 to be safe)
    if (key.length < 10) {
      return { valido: false, erro: 'A API Key parece muito curta (mínimo 10 caracteres).' };
    }

    // 3. Check for spaces (API keys should be a single continuous string)
    if (key.includes(' ')) {
      return { valido: false, erro: 'A API Key não deve conter espaços em branco.' };
    }

    // REMOVED: Regex check for strict alphanumeric characters.
    // We now allow dashes, underscores, and other characters, leaving the verification to the actual API call.

    return { valido: true, erro: null };
  },

  /**
   * Validates the Company Domain (subdomain)
   * @param {string} domain 
   * @returns {Object} { valido: boolean, erro: string|null }
   */
  validarDomain(domain) {
    if (!domain) {
      return { valido: false, erro: 'O domínio da empresa é obrigatório.' };
    }

    const d = domain.trim().toLowerCase();

    // Check for common mistakes like full URL
    if (d.includes('pipedrive.com') || d.includes('http')) {
      return { valido: false, erro: 'Informe apenas o subdomínio (ex: "minha-empresa", não a URL completa).' };
    }

    if (d.length < 3) {
      return { valido: false, erro: 'O domínio deve ter pelo menos 3 caracteres.' };
    }

    return { valido: true, erro: null };
  }
};