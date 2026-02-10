import { supabase } from '@/lib/customSupabaseClient';

/**
 * Performs a robust upsert operation.
 * 
 * Strategy:
 * 1. Try native Supabase `upsert` first (Atomic, better performance).
 * 2. If that fails (e.g., missing unique constraint/index causing 42P10), 
 *    fallback to a manual "Select then Update or Insert" pattern.
 * 
 * @param {string} table - The table name
 * @param {object} data - The data object to insert or update
 * @param {object} uniqueKeys - Object containing key-value pairs to identify the unique record (e.g., { user_id: '...', mes: '...' })
 * @returns {Promise<{ data: any, error: any }>}
 */
export async function safeUpsert(table, data, uniqueKeys) {
  // 1. Try native upsert first
  try {
    // Construct the onConflict string from uniqueKeys keys
    const onConflict = Object.keys(uniqueKeys).join(',');
    
    const { data: result, error } = await supabase
      .from(table)
      .upsert(data, { onConflict })
      .select()
      .single();

    // If successful, return immediately
    if (!error) {
      return { data: result, error: null };
    }
    
    // If error is generic or related to constraints (42P10), log warning and proceed to fallback
    console.warn(`[safeUpsert] Native upsert failed for table '${table}'. Falling back to manual check. Error code: ${error.code}, Message: ${error.message}`);
    
  } catch (e) {
    console.warn(`[safeUpsert] Exception during native upsert for '${table}'. Falling back.`, e);
  }

  // 2. Fallback: Manual Select -> Update/Insert
  try {
    // Build query to find existing record
    let query = supabase.from(table).select('id');
    
    Object.entries(uniqueKeys).forEach(([key, value]) => {
      query = query.eq(key, value);
    });

    const { data: existingRecord, error: selectError } = await query.maybeSingle();

    if (selectError) {
      console.error(`[safeUpsert] Error checking existence in '${table}'`, selectError);
      return { data: null, error: selectError };
    }

    // If record exists, UPDATE
    if (existingRecord) {
      const { data: updatedData, error: updateError } = await supabase
        .from(table)
        .update(data)
        .eq('id', existingRecord.id)
        .select()
        .single();
      
      return { data: updatedData, error: updateError };
    } 
    
    // If record does not exist, INSERT
    else {
      const { data: insertedData, error: insertError } = await supabase
        .from(table)
        .insert([data])
        .select()
        .single();
      
      return { data: insertedData, error: insertError };
    }

  } catch (err) {
    console.error(`[safeUpsert] Critical failure in fallback logic for '${table}'`, err);
    return { data: null, error: err };
  }
}