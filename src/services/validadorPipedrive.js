/**
 * Validador de dados para Pipedrive
 * Garante que campos obrigatórios estejam presentes antes de enviar
 */

export const validadorPipedrive = {
  /**
   * Valida dados de Pessoa (Person)
   * @param {Object} dados 
   * @throws {Error} Se inválido
   */
  validarPessoa(dados) {
    if (!dados) throw new Error("Dados não fornecidos para Pessoa");
    
    // Nome é obrigatório
    if (!dados.name || typeof dados.name !== 'string' || dados.name.trim() === '') {
      throw new Error("Campo 'name' é obrigatório para Pessoa (Pipedrive)");
    }

    // Validação básica de email se existir
    if (dados.email && !Array.isArray(dados.email)) {
        // Pipedrive aceita array de emails ou string. Se for string, verificar formato.
        if (typeof dados.email === 'string' && !dados.email.includes('@')) {
             console.warn("Email pode estar em formato inválido:", dados.email);
        }
    }
    
    return true;
  },

  /**
   * Valida dados de Negócio (Deal)
   * @param {Object} dados 
   * @throws {Error} Se inválido
   */
  validarDeal(dados) {
    if (!dados) throw new Error("Dados não fornecidos para Deal");

    if (!dados.title || dados.title.trim() === '') {
      throw new Error("Campo 'title' é obrigatório para Deal (Pipedrive)");
    }

    if (!dados.person_id && !dados.org_id) {
       console.warn("Deal criado sem person_id ou org_id - ficará órfão");
    }

    return true;
  },

  /**
   * Valida dados de Atividade (Activity)
   * @param {Object} dados 
   * @throws {Error} Se inválido
   */
  validarAtividade(dados) {
    if (!dados) throw new Error("Dados não fornecidos para Atividade");

    // No Pipedrive API v1, 'subject' é o campo. Algumas libs usam title e mapeiam.
    // Vamos garantir que um dos dois exista.
    if ((!dados.subject || dados.subject.trim() === '') && (!dados.title || dados.title.trim() === '')) {
      throw new Error("Campo 'subject' (assunto) é obrigatório para Atividade (Pipedrive)");
    }

    return true;
  },

  /**
   * Valida dados de Nota (Note)
   * @param {Object} dados 
   * @throws {Error} Se inválido
   */
  validarNota(dados) {
    if (!dados) throw new Error("Dados não fornecidos para Nota");

    if (!dados.content || dados.content.trim() === '') {
      throw new Error("Campo 'content' é obrigatório para Nota (Pipedrive)");
    }
    
    if (!dados.person_id && !dados.deal_id && !dados.org_id) {
        throw new Error("Nota deve estar associada a uma Pessoa, Deal ou Organização");
    }

    return true;
  },

  /**
   * Valida genérico baseado no endpoint
   */
  validarPorEndpoint(endpoint, dados) {
      if (endpoint.includes('persons')) return this.validarPessoa(dados);
      if (endpoint.includes('deals')) return this.validarDeal(dados);
      if (endpoint.includes('activities')) return this.validarAtividade(dados);
      if (endpoint.includes('notes')) return this.validarNota(dados);
      return true;
  }
};