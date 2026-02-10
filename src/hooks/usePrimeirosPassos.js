
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { supabase } from '@/lib/customSupabaseClient';

export const usePrimeirosPassos = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      console.log('[usePrimeirosPassos] Fetching data for user:', user.id);
      
      const { data: result, error: fetchError } = await supabase
        .from('primeiros_passos')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle(); // Changed from .single() to prevent PGRST116

      if (fetchError) {
        // PGRST205: relation does not exist (table missing)
        if (fetchError.code === '42P01') {
          console.warn('[usePrimeirosPassos] Table primeiros_passos does not exist yet.');
          setData(null);
        } else {
          throw fetchError;
        }
      } else {
        setData(result);
      }
    } catch (err) {
      console.error('[usePrimeirosPassos] Error fetching data:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
};
