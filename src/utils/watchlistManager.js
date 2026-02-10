import { supabase } from '@/lib/customSupabaseClient';

/**
 * Watchlist Manager Utility
 * Handles adding, removing, and checking watchlist status.
 */

export const addToWatchlist = async (userId, opportunityId) => {
  if (!userId || !opportunityId) return { error: 'Missing userId or opportunityId' };
  
  try {
    const { error } = await supabase
      .from('watchlists')
      .insert({ user_id: userId, opportunity_id: opportunityId });
      
    if (error) {
      // Ignore unique violation if already added
      if (error.code === '23505') return { success: true, message: 'Already in watchlist' };
      throw error;
    }
    
    return { success: true };
  } catch (error) {
    console.error('Error adding to watchlist:', error);
    return { error };
  }
};

export const removeFromWatchlist = async (userId, opportunityId) => {
  if (!userId || !opportunityId) return { error: 'Missing userId or opportunityId' };
  
  try {
    const { error } = await supabase
      .from('watchlists')
      .delete()
      .eq('user_id', userId)
      .eq('opportunity_id', opportunityId);
      
    if (error) throw error;
    
    return { success: true };
  } catch (error) {
    console.error('Error removing from watchlist:', error);
    return { error };
  }
};

export const isInWatchlist = async (userId, opportunityId) => {
  if (!userId || !opportunityId) return false;
  
  try {
    const { data, error } = await supabase
      .from('watchlists')
      .select('id')
      .eq('user_id', userId)
      .eq('opportunity_id', opportunityId)
      .maybeSingle();
      
    if (error) throw error;
    
    return !!data;
  } catch (error) {
    console.error('Error checking watchlist status:', error);
    return false;
  }
};

export const getUserWatchlist = async (userId) => {
  if (!userId) return [];
  
  try {
    const { data, error } = await supabase
      .from('watchlists')
      .select('opportunity_id')
      .eq('user_id', userId);
      
    if (error) throw error;
    
    return data.map(item => item.opportunity_id);
  } catch (error) {
    console.error('Error getting watchlist:', error);
    return [];
  }
};