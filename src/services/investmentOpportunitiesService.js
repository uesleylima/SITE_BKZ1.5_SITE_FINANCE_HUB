import { supabase } from '@/lib/customSupabaseClient';
import { MOCK_OPPORTUNITIES } from '@/data/mockOpportunities';

/**
 * Service to handle Investment Opportunities operations
 */
export const investmentOpportunitiesService = {
  
  /**
   * Fetch all opportunities, optionally filtering by category
   */
  async getAllOpportunities(categoryFilter = null) {
    try {
      let query = supabase
        .from('investment_opportunities')
        .select('*')
        .order('priority', { ascending: false });

      if (categoryFilter) {
        query = query.eq('category', categoryFilter);
      }

      const { data, error } = await query;

      if (error) throw error;

      // If database is empty, return mock data
      if (!data || data.length === 0) {
        console.warn('⚠️ No data in DB, using mock data for Investment Opportunities');
        if (categoryFilter) {
          return MOCK_OPPORTUNITIES.filter(op => op.category === categoryFilter);
        }
        return MOCK_OPPORTUNITIES;
      }

      return data;
    } catch (error) {
      console.error('Error fetching opportunities:', error);
      // Fallback to mock on error
      return categoryFilter 
        ? MOCK_OPPORTUNITIES.filter(op => op.category === categoryFilter)
        : MOCK_OPPORTUNITIES;
    }
  },

  /**
   * Fetch opportunities grouped by category
   */
  async getOpportunitiesGrouped() {
    const allOps = await this.getAllOpportunities();
    
    // Group by category
    const grouped = allOps.reduce((acc, curr) => {
      const cat = curr.category;
      if (!acc[cat]) {
        acc[cat] = [];
      }
      acc[cat].push(curr);
      return acc;
    }, {});

    return grouped;
  },

  /**
   * Admin: Create new opportunity
   */
  async createOpportunity(opportunityData) {
    try {
      const { data, error } = await supabase
        .from('investment_opportunities')
        .insert([opportunityData])
        .select();

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error creating opportunity:', error);
      return { success: false, error };
    }
  },

  /**
   * Seed Mock Data to DB (Helper for dev)
   */
  async seedMockData() {
    try {
      // Remove IDs to let Supabase generate UUIDs
      const cleanData = MOCK_OPPORTUNITIES.map(({ id, ...rest }) => rest);
      
      const { error } = await supabase
        .from('investment_opportunities')
        .insert(cleanData);
        
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Error seeding data:', error);
      return { success: false, error };
    }
  }
};