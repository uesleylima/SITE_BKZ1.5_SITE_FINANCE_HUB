import { supabase } from '@/lib/customSupabaseClient';

export const irOpportunitiesService = {
  async detectOpportunities(userId, profileId, incomes, assets) {
    const opportunities = [];

    // 1. PGBL Opportunity
    const totalTaxable = incomes.reduce((acc, i) => acc + (Number(i.gross_value) || 0), 0);
    if (totalTaxable > 100000) {
        opportunities.push({
            user_id: userId,
            profile_id: profileId,
            title: 'Aporte em PGBL',
            description: 'Você possui renda tributável alta. Um aporte em PGBL pode deduzir até 12% da base de cálculo.',
            category: 'Investments',
            priority: 'high',
            potential_savings: totalTaxable * 0.12 * 0.275, // Approx tax saving
            risk: 'low',
            action: 'Simular Aporte',
            status: 'new'
        });
    }

    // 2. Health Deductions Review
    opportunities.push({
        user_id: userId,
        profile_id: profileId,
        title: 'Revisão de Recibos Médicos',
        description: 'Certifique-se de que todos os reembolsos de plano de saúde foram abatidos para evitar malha fina.',
        category: 'Compliance',
        priority: 'critical',
        potential_savings: 0,
        risk: 'high',
        action: 'Revisar Recibos',
        status: 'new'
    });

    // Save to DB (upsert logic needed normally, here simple insert for demo)
    // We check if exists to avoid dupes
    for (const opp of opportunities) {
        const { data: existing } = await supabase.from('ir_opportunities')
           .select('id').eq('user_id', userId).eq('title', opp.title).maybeSingle();
        
        if (!existing) {
            await supabase.from('ir_opportunities').insert(opp);
        }
    }

    return await this.listOpportunities(userId);
  },

  async listOpportunities(userId) {
     const { data } = await supabase.from('ir_opportunities').select('*').eq('user_id', userId);
     return data || [];
  },

  async markAsReviewed(id, status = 'reviewed') {
     await supabase.from('ir_opportunities').update({ status }).eq('id', id);
  }
};