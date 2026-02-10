
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { seuInvestimentosService } from '@/services/seuInvestimentosService';

export function useUnderstandingYouData() {
  const { user } = useAuth();
  const [data, setData] = useState({ renda: {}, outrasRendas: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function fetchData() {
      if (!user) return;
      
      try {
        setLoading(true);
        const result = await seuInvestimentosService.loadUnderstandingYouData(user.id);
        
        if (mounted) {
          setData(result);
          setError(null);
        }
      } catch (err) {
        console.error("Error fetching Understanding You data:", err);
        if (mounted) setError(err);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchData();

    return () => { mounted = false; };
  }, [user]);

  return { ...data, loading, error };
}
