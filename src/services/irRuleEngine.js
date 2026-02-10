import { supabase } from '@/lib/customSupabaseClient';

export const irRuleEngine = {
  /**
   * Fetch active ruleset from ir_rulesets table for given tax year
   */
  async getActiveRuleset(taxYear) {
    try {
      const { data, error } = await supabase
        .from('ir_rulesets')
        .select('*')
        .eq('tax_year', taxYear)
        .maybeSingle();

      if (error) throw error;
      
      // Fallback defaults if no ruleset found in DB
      if (!data) {
        return {
          tax_year: taxYear,
          exempt_threshold: 2259.20,
          deduction_per_dependent: 2275.08,
          standard_discount_rate: 0.20,
          standard_discount_limit: 16754.34,
          education_limit: 3561.50,
          brackets: [
             { limit: 2259.20, rate: 0, deduction: 0 },
             { limit: 2826.65, rate: 0.075, deduction: 169.44 },
             { limit: 3751.05, rate: 0.15, deduction: 381.44 },
             { limit: 4664.68, rate: 0.225, deduction: 662.77 },
             { limit: Infinity, rate: 0.275, deduction: 896.00 }
          ]
        };
      }
      return data;
    } catch (error) {
      console.error('Error fetching ruleset:', error);
      return null;
    }
  },

  /**
   * Validate if deduction type is eligible based on ruleset conditions
   */
  async checkEligibility(userId, taxYear, deductionType) {
    // This would typically involve checking user profile, age, income type, etc.
    // For now, we return true for standard types, but this is the placeholder for complex logic
    const allowedTypes = ['health', 'education', 'dependent', 'alimony', 'pgbl', 'book_fund'];
    return allowedTypes.includes(deductionType);
  },

  /**
   * Apply deduction cap limits from ruleset
   */
  async calculateDeductionCap(taxYear, deductionType, amount) {
    const ruleset = await this.getActiveRuleset(taxYear);
    if (!ruleset) return amount;

    switch (deductionType) {
      case 'education':
        return Math.min(amount, ruleset.education_limit);
      case 'dependent':
        return ruleset.deduction_per_dependent; // Fixed amount per dependent usually
      case 'health':
        return amount; // No limit typically for health
      case 'simplified':
        return Math.min(amount, ruleset.standard_discount_limit);
      default:
        return amount;
    }
  },

  /**
   * Map field names to fiscal form codes
   */
  mapToFiscalCode(taxYear, fieldName) {
    const map = {
        'salary': '01',
        'health': '01-DM',
        'education': '01-DE',
        'dependent': 'DEP',
        'pension': '03',
        'rent': '06'
    };
    return map[fieldName] || '99';
  }
};