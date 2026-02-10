import { pipedriveAPI } from './pipedriveAPI';
import { supabase } from '@/lib/customSupabaseClient';
import { retryManager } from './retryManager';

/**
 * Service responsible for business logic related to Pipedrive Activities and Persons
 * ensuring robust data validation before sending.
 */
export const pipedriveService = {
  
  /**
   * Creates or updates a person in Pipedrive ensuring mandatory fields
   * @param {Object} dados - { name, email, phone, ... }
   */
  async criarOuAtualizarPessoa(dados) {
    return retryManager.retry(async () => {
      // 1. Validate and Fix Mandatory Fields (NAME)
      let nomeFinal = dados.name || dados.nome || dados.full_name;
      
      // Fallback 1: Try to derive from email
      if (!nomeFinal && dados.email) {
        nomeFinal = dados.email.split('@')[0];
      }
      
      // Fallback 2: Generic default
      if (!nomeFinal || nomeFinal.trim().length === 0) {
        nomeFinal = 'Cliente Sem Nome';
      }

      const pessoaPayload = {
        name: nomeFinal.trim(),
        email: dados.email ? [ { value: dados.email, primary: true } ] : undefined,
        phone: dados.phone ? [ { value: dados.phone, primary: true } ] : undefined
      };

      // 2. Check if person exists by email
      if (dados.email) {
        const searchResult = await pipedriveAPI.listPersons({ 
          term: dados.email, 
          search_by_email: 1 
        });

        if (searchResult && searchResult.data && searchResult.data.length > 0) {
          const personId = searchResult.data[0].id;
          console.log(`Pessoa encontrada no Pipedrive (ID: ${personId}). Atualizando...`);
          return await pipedriveAPI.updatePerson(personId, pessoaPayload);
        }
      }

      // 3. Create new if not found
      console.log('Criando nova pessoa no Pipedrive:', pessoaPayload.name);
      const newPerson = await pipedriveAPI.createPerson(pessoaPayload);
      
      return newPerson;
    });
  },

  /**
   * Creates a Deal associated with a Person
   */
  async criarDeal(personId, title, value = 0, stageId = null) {
    if (!personId) throw new Error('Person ID is required to create a Deal');
    if (!title) throw new Error('Deal title is required');

    const dealPayload = {
      title: title,
      person_id: personId,
      value: value,
      status: 'open'
    };

    if (stageId) dealPayload.stage_id = stageId;

    return await pipedriveAPI.createDeal(dealPayload);
  },

  /**
   * Creates an Activity
   */
  async criarAtividade(dados) {
    // Validate mandatory
    if (!dados.subject) throw new Error('Activity subject is required');
    if (!dados.type) throw new Error('Activity type is required');

    return await pipedriveAPI._request('/activities', 'POST', {
      subject: dados.subject,
      type: dados.type,
      done: dados.done ? 1 : 0,
      person_id: dados.person_id,
      deal_id: dados.deal_id,
      due_date: dados.due_date,
      note: dados.note
    });
  },

  /**
   * Fetches all activities for a user (by resolving email)
   */
  async obterTodasAtividades(userId) {
    try {
        // 1. Get user email from Supabase
        const { data: { user } } = await supabase.auth.getUser();
        if (!user || !user.email) return [];

        // 2. Find Person in Pipedrive
        const persons = await pipedriveAPI.listPersons({ term: user.email, search_by_email: 1 });
        if (!persons?.data?.[0]?.id) return [];
        
        const personId = persons.data[0].id;

        // 3. Fetch Activities
        const activities = await pipedriveAPI._request(`/persons/${personId}/activities?limit=50`);
        
        if (!activities?.data) return [];

        return activities.data.map(a => ({
            id: a.id,
            title: a.subject,
            type: a.type,
            date: `${a.due_date}T${a.due_time || '00:00:00'}`,
            status: a.done ? 'done' : 'pending',
            description: a.note,
            meta: { link: a.location } 
        }));

    } catch (error) {
        console.error('Erro ao obter atividades:', error);
        return [];
    }
  },

  /**
   * Creates a networking opportunity (Deal)
   */
  async criarOportunidadeNetworking(dados) {
      const { userId, titulo, descricao, tipo } = dados;
      
      try {
        // 1. Get user email
        const { data: { user } } = await supabase.auth.getUser();
        if (!user || !user.email) throw new Error('Usuário não identificado');

        // 2. Find or Create Person
        const person = await this.criarOuAtualizarPessoa({
            email: user.email,
            name: user.user_metadata?.full_name || user.email.split('@')[0]
        });
        
        // Handle different response structures from create/update
        const personId = person.data?.id || person.id; 
        
        if (!personId) throw new Error('Falha ao identificar pessoa no CRM');

        // 3. Create Deal
        return await this.criarDeal(personId, `[Networking] ${titulo}`, 0);

      } catch (error) {
          console.error('Erro ao criar oportunidade:', error);
          throw error;
      }
  }
};

// Alias for backward compatibility
export const pipedriveActivityService = pipedriveService;