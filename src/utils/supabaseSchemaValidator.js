import { supabase } from '@/lib/customSupabaseClient';

/**
 * Utility to validate Supabase schema existence and column availability.
 * Helps prevent runtime errors when querying tables or columns that might not exist yet.
 */
export const supabaseSchemaValidator = {
  /**
   * Checks if a specific column exists in a table by attempting a lightweight query.
   * @param {string} table - The table name
   * @param {string} column - The column name to check
   * @returns {Promise<boolean>} - True if column exists, False otherwise
   */
  async checkColumnExists(table, column) {
    try {
      // Attempt to select the column with a limit of 0 (no data transfer)
      const { error } = await supabase
        .from(table)
        .select(column)
        .limit(1);
      
      // Postgres error code 42703 means "undefined_column"
      if (error && error.code === '42703') {
        console.warn(`Schema Validator: Column '${column}' does not exist in table '${table}'.`);
        return false;
      }
      
      // Postgres error code 42P01 means "undefined_table"
      if (error && error.code === '42P01') {
        console.warn(`Schema Validator: Table '${table}' does not exist.`);
        return false;
      }

      return true;
    } catch (e) {
      console.error('Schema Validator Error:', e);
      return false;
    }
  },

  /**
   * Verifies if a table exists.
   * @param {string} table 
   * @returns {Promise<boolean>}
   */
  async checkTableExists(table) {
    try {
      const { error } = await supabase
        .from(table)
        .select('count', { count: 'exact', head: true });
        
      if (error && error.code === '42P01') {
        return false;
      }
      return true;
    } catch (e) {
      return false;
    }
  }
};