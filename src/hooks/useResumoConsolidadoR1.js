import { useState, useEffect } from 'react';
import { lerResumoConsolidado } from '@/utils/resumoConsolidado';

export function useResumoConsolidadoR1() {
  const [resumo, setResumo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadResumo = () => {
      try {
        const data = lerResumoConsolidado();
        setResumo(data);
      } catch (e) {
        console.error("Failed to load resumo", e);
      } finally {
        setLoading(false);
      }
    };

    loadResumo();

    const handleStorageChange = (e) => {
      // Listen to specific key or generic storage event
      if (!e.key || e.key === 'bkz:resumoConsolidado') {
        loadResumo();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Also listen for custom events if dispatched within the same window context
    // The storage event usually only fires for other tabs/windows
    const originalSetItem = localStorage.setItem;
    localStorage.setItem = function(key, value) {
        const event = new Event('storage');
        event.key = key;
        event.newValue = value;
        window.dispatchEvent(event);
        originalSetItem.apply(this, arguments);
    };

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  return { resumo, loading };
}