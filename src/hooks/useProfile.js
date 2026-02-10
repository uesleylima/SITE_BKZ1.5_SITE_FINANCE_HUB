
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';

export function useProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    let retryCount = 0;
    const maxRetries = 3;

    async function fetchProfile() {
      if (!user) {
        if (mounted) {
          setProfile(null);
          setLoading(false);
        }
        return;
      }

      try {
        const { data, error: supabaseError } = await supabase
          .from('user_profile')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (supabaseError) {
          throw supabaseError;
        }

        if (mounted) {
          setProfile(data);
          setError(null);
          setLoading(false);
        }
      } catch (err) {
        console.error('Error fetching profile:', err);
        
        // Retry logic for network errors
        if (retryCount < maxRetries && (err.message?.includes('fetch') || err.status === 503)) {
          retryCount++;
          const delay = Math.pow(2, retryCount) * 1000; // Exponential backoff
          setTimeout(fetchProfile, delay);
          return;
        }

        if (mounted) {
          setError(err);
          // Graceful degradation: keep loading false so UI can render (potentially with empty profile)
          setLoading(false); 
        }
      }
    }

    setLoading(true);
    fetchProfile();

    return () => {
      mounted = false;
    };
  }, [user]);

  return { profile, loading, error };
}
