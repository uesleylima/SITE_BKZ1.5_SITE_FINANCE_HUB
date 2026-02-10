
import { supabase } from '@/lib/customSupabaseClient';

export const simuladorService = {
  // Public: Get Categories
  async getCategories() {
    const { data, error } = await supabase
      .from('simulation_categories')
      .select('*')
      // Removed is_active filter as column doesn't exist
      // Changed order from order_display (doesn't exist) to name
      .order('name', { ascending: true });
    
    if (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
    return data || [];
  },

  // Public: Get Tools by Category
  async getToolsByCategory(categoryId) {
    if (!categoryId) return [];
    
    const { data, error } = await supabase
      .from('simulation_tools')
      .select('*')
      .eq('category_id', categoryId)
      // Removed is_active filter as column doesn't exist
      // Changed order from order_display (doesn't exist) to name
      .order('name', { ascending: true });
    
    if (error) {
      console.error('Error fetching simulators:', error);
      throw error;
    }
    return data || [];
  },

  // Public: Save Simulation Run
  async saveSimulation(toolId, inputData, outputData) {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('simulation_runs')
      .insert([{
        user_id: user.id,
        tool_id: toolId,
        input_data: inputData,
        output_data: outputData,
        updated_at: new Date().toISOString()
      }])
      .select()
      .single();
      
    if (error) {
        console.error('Error saving simulation:', error);
        throw error;
    }
    return data;
  },

  // Admin: Fetch All Categories
  async fetchAllCategoriesAdmin() {
    const { data, error } = await supabase
      .from('simulation_categories')
      .select('*')
      .order('created_at', { ascending: false });
      
    if (error) throw error;
    return data || [];
  },

  // Admin: Fetch All Simulators
  async fetchAllSimulatorsAdmin() {
    const { data, error } = await supabase
      .from('simulation_tools')
      .select('*, simulation_categories(name)')
      .order('created_at', { ascending: false });
      
    if (error) throw error;
    return data || [];
  },

  // Admin: Fetch Settings
  async fetchSimulationSettings() {
    const { data, error } = await supabase
      .from('simulation_settings')
      .select('*');
      
    if (error) {
        console.warn("Could not fetch settings", error);
        return { timeline_config: { min_age: 18, max_age: 80 } };
    }
    
    const settingsObj = {};
    if (data) {
        data.forEach(item => {
            settingsObj[item.key] = item.value;
        });
    }
    return settingsObj;
  },

  // Legacy/Helper methods
  async fetchSimulationRuns(userId) {
    const { data, error } = await supabase
      .from('simulation_runs')
      .select('*, simulation_tools(name, icon)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
      
    if (error) {
        console.error('Error fetching runs:', error);
        return [];
    }
    return data || [];
  },

  // Compatibility aliases
  fetchCategories: async function() { return this.getCategories() },
  fetchSimulators: async function(id) { return this.getToolsByCategory(id) },
  saveSimulationRun: async function(uid, toolId, goalId, input, output) { return this.saveSimulation(toolId, input, output) }
};
