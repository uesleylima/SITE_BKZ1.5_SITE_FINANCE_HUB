import { supabase } from '@/lib/customSupabaseClient';
import { saudeFamiliaService } from '@/services/saudeFamiliaService';

export const irInteligenteService = {
  // --- Profiles ---
  async getIrProfile(userId, taxYear) {
    try {
      const { data, error } = await supabase
        .from('ir_profiles')
        .select('*')
        .eq('user_id', userId)
        .eq('tax_year', taxYear)
        .maybeSingle(); 
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching IR profile:', error);
      return null;
    }
  },

  async createIrProfile(profileData) {
    const { data, error } = await supabase
      .from('ir_profiles')
      .insert([profileData])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateIrProfile(id, updates) {
    const { data, error } = await supabase
      .from('ir_profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // --- Dependents ---
  async getIrDependents(userId, taxYear) {
    const { data, error } = await supabase
      .from('ir_dependents')
      .select('*')
      .eq('user_id', userId)
      .eq('tax_year', taxYear);
    
    if (error) {
      console.error('Error fetching dependents:', error);
      return [];
    }
    return data || [];
  },

  async addIrDependent(dependentData) {
    const { data, error } = await supabase
      .from('ir_dependents')
      .insert([dependentData])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // --- Incomes ---
  async getIrIncomes(userId, taxYear) {
    const { data, error } = await supabase
      .from('ir_incomes')
      .select('*')
      .eq('user_id', userId)
      .eq('tax_year', taxYear);
    
    if (error) {
      console.error('Error fetching incomes:', error);
      return [];
    }
    return data || [];
  },

  async addIrIncome(incomeData) {
    const { data, error } = await supabase
      .from('ir_incomes')
      .insert([incomeData])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // --- Deductions ---
  async getIrDeductions(userId, taxYear) {
    const { data, error } = await supabase
      .from('ir_deductions')
      .select('*')
      .eq('user_id', userId)
      .eq('tax_year', taxYear);
    
    if (error) {
      console.error('Error fetching deductions:', error);
      return [];
    }
    return data || [];
  },

  async addIrDeduction(deductionData) {
    const { data, error } = await supabase
      .from('ir_deductions')
      .insert([deductionData])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // --- Assets ---
  async getIrAssets(userId, taxYear) {
    const { data, error } = await supabase
      .from('ir_assets')
      .select('*')
      .eq('user_id', userId)
      .eq('tax_year', taxYear);
    
    if (error) {
      console.error('Error fetching assets:', error);
      return [];
    }
    return data || [];
  },

  async addIrAsset(assetData) {
    const { data, error } = await supabase
      .from('ir_assets')
      .insert([assetData])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // --- Liabilities ---
  async getIrLiabilities(userId, taxYear) {
    const { data, error } = await supabase
      .from('ir_liabilities')
      .select('*')
      .eq('user_id', userId)
      .eq('tax_year', taxYear);
    
    if (error) {
      console.error('Error fetching liabilities:', error);
      return [];
    }
    return data || [];
  },

  async addIrLiability(liabilityData) {
    const { data, error } = await supabase
      .from('ir_liabilities')
      .insert([liabilityData])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // --- Helpers ---
  async calculateCompletude(userId, taxYear) {
    const [incomes, deductions, assets, dependents] = await Promise.all([
      this.getIrIncomes(userId, taxYear),
      this.getIrDeductions(userId, taxYear),
      this.getIrAssets(userId, taxYear),
      this.getIrDependents(userId, taxYear)
    ]);

    let score = 0;
    // Simple logic for scoring
    if (incomes && incomes.length > 0) score += 25;
    if (deductions && deductions.length > 0) score += 25;
    if (assets && assets.length > 0) score += 25;
    if (dependents && dependents.length > 0) score += 25;

    // Update profile with score
    const profile = await this.getIrProfile(userId, taxYear);
    if (profile) {
      await this.updateIrProfile(profile.id, { completude_percentage: score });
    }

    return score;
  },

  // --- Sync Logic ---

  async syncSaudeFamiliaToIr(userId, taxYear) {
    try {
      let profile = await this.getIrProfile(userId, taxYear);
      if (!profile) {
        profile = await this.createIrProfile({
          user_id: userId,
          tax_year: taxYear,
          status: 'in_progress',
          completude_percentage: 0
        });
      }

      const household = await saudeFamiliaService.getHousehold(userId);
      if (!household) return false;

      const [members, calendarEvents] = await Promise.all([
        saudeFamiliaService.getHouseholdMembers(household.id),
        saudeFamiliaService.getHealthCalendarEvents(household.id)
      ]);

      let syncCount = 0;

      // Sync Dependents
      if (members && members.length > 0) {
        for (const member of members) {
          const { data: existingDep } = await supabase
            .from('ir_dependents')
            .select('id')
            .eq('profile_id', profile.id)
            .eq('name', member.name)
            .maybeSingle();

          if (!existingDep) {
             await this.addIrDependent({
               user_id: userId,
               profile_id: profile.id,
               tax_year: taxYear,
               name: member.name,
               relationship: member.relationship || 'Outros',
               birth_date: member.date_of_birth,
               is_qualified: true
             });
             syncCount++;
          }
        }
      }

      // Sync Health Deductions
      if (calendarEvents && calendarEvents.length > 0) {
        for (const event of calendarEvents) {
            if (event.event_type !== 'consultation' && event.event_type !== 'exam') continue;

            const description = `Importado SF: ${event.title}`;
            const { data: existingDed } = await supabase
                .from('ir_deductions')
                .select('id')
                .eq('profile_id', profile.id)
                .eq('description', description)
                .maybeSingle();

            if (!existingDed && event.estimated_cost) {
                await this.addIrDeduction({
                    user_id: userId,
                    profile_id: profile.id,
                    tax_year: taxYear,
                    category: 'health',
                    provider_name: 'Prestador de Saúde',
                    description: description,
                    value: event.estimated_cost,
                    is_validated: false
                });
                syncCount++;
            }
        }
      }

      if (syncCount > 0) await this.calculateCompletude(userId, taxYear);
      return syncCount > 0;

    } catch (e) {
      console.error("Error syncing Saude Familia to IR:", e);
      return false;
    }
  },

  async syncPortfolioToIr(userId, taxYear) {
    try {
        let profile = await this.getIrProfile(userId, taxYear);
        if (!profile) {
            profile = await this.createIrProfile({
                user_id: userId,
                tax_year: taxYear,
                status: 'in_progress',
                completude_percentage: 0
            });
        }

        // Get User's Investment Wallets
        const { data: carteiras } = await supabase
            .from('carteiras_investimento')
            .select('id')
            .eq('user_id', userId);
        
        if (!carteiras || carteiras.length === 0) return false;
        
        const carteiraIds = carteiras.map(c => c.id);
        let syncCount = 0;

        // 1. Sync Properties (Imóveis)
        const { data: imoveis } = await supabase
            .from('bens_imoveis')
            .select('*')
            .in('carteira_id', carteiraIds);

        if (imoveis && imoveis.length > 0) {
            for (const imovel of imoveis) {
                const desc = `Imóvel: ${imovel.localizacao || 'Sem endereço'} (${imovel.tipo})`;
                
                const { data: existing } = await supabase
                    .from('ir_assets')
                    .select('id')
                    .eq('profile_id', profile.id)
                    .eq('description', desc)
                    .maybeSingle();

                if (!existing) {
                    await this.addIrAsset({
                        user_id: userId,
                        profile_id: profile.id,
                        tax_year: taxYear,
                        code: '11', // Generic code for property
                        description: desc,
                        value_current_year: imovel.valor_estimado || 0,
                        value_previous_year: 0,
                        location_country: 'BR',
                        acquired_date: imovel.data_aquisicao || null
                    });
                    syncCount++;
                }
            }
        }

        // 2. Sync Fixed Income (Renda Fixa)
        const { data: rendaFixa } = await supabase
            .from('investimentos_renda_fixa')
            .select('*')
            .in('carteira_id', carteiraIds);

        if (rendaFixa && rendaFixa.length > 0) {
             for (const rf of rendaFixa) {
                const desc = `Renda Fixa: ${rf.nome_produto} (${rf.tipo})`;
                
                const { data: existing } = await supabase
                    .from('ir_assets')
                    .select('id')
                    .eq('profile_id', profile.id)
                    .eq('description', desc)
                    .maybeSingle();

                if (!existing) {
                    await this.addIrAsset({
                        user_id: userId,
                        profile_id: profile.id,
                        tax_year: taxYear,
                        code: '45', // Aplicação de Renda Fixa
                        description: desc,
                        value_current_year: rf.valor_atual || 0,
                        value_previous_year: 0,
                        location_country: 'BR'
                    });
                    syncCount++;
                }
             }
        }

        if (syncCount > 0) await this.calculateCompletude(userId, taxYear);
        return syncCount > 0;

    } catch (e) {
        console.error("Sync Portfolio Error", e);
        return false;
    }
  }
};