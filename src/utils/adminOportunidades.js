import { supabase } from '@/lib/customSupabaseClient';

export const getOpportunities = async () => {
  try {
    const { data, error } = await supabase
      .from('opportunities')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching opportunities:', error);
    return { data: null, error };
  }
};

export const createOpportunity = async (opportunityData) => {
  try {
    // Safety check for required fields
    const safeData = {
      ...opportunityData,
      title: opportunityData.title || opportunityData.name || opportunityData.ticker || 'Nova Oportunidade',
      type: opportunityData.type || opportunityData.asset_class || 'asset'
    };

    const { data, error } = await supabase
      .from('opportunities')
      .insert([safeData])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error creating opportunity:', error);
    return { data: null, error };
  }
};

export const updateOpportunity = async (id, updates) => {
  try {
    const { data, error } = await supabase
      .from('opportunities')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error updating opportunity:', error);
    return { data: null, error };
  }
};

export const deleteOpportunity = async (id) => {
  try {
    const { error } = await supabase
      .from('opportunities')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return { error: null };
  } catch (error) {
    console.error('Error deleting opportunity:', error);
    return { error };
  }
};

export const bulkImportOpportunities = async (opportunities) => {
  try {
    // Basic validation / cleaning could happen here
    const { data, error } = await supabase
      .from('opportunities')
      .insert(opportunities)
      .select();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error bulk importing:', error);
    return { data: null, error };
  }
};

export const parseCSV = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      const lines = text.split('\n');
      const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
      
      const result = lines.slice(1).filter(l => l.trim()).map(line => {
        // Handle comma within quotes if necessary, simpler split for now
        const values = line.split(','); 
        const obj = {};
        headers.forEach((header, i) => {
          let val = values[i]?.trim().replace(/"/g, '');
          // Basic type conversion
          if (val === 'true') val = true;
          if (val === 'false') val = false;
          if (!isNaN(parseFloat(val)) && isFinite(val)) val = parseFloat(val);
          obj[header] = val;
        });
        return obj;
      });
      resolve(result);
    };
    reader.onerror = (error) => reject(error);
    reader.readAsText(file);
  });
};