
import { useState, useCallback } from 'react';
import { irSimulatorService } from '@/services/irSimulatorService';

export function useIrSimulator() {
  const [scenarios, setScenarios] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const calculateScenarios = useCallback((data) => {
    // Validate data to ensure we don't calculate on empty sets inappropriately
    if (!data || typeof data.totalIncome !== 'number') {
        console.warn("Invalid data passed to calculateScenarios", data);
        return;
    }

    setLoading(true);
    setError(null);
    
    try {
        // Use a small timeout to prevent UI blocking on heavy calc, though calc is fast
        // Also helps break potential synchronous render loops if called directly in effect
        setTimeout(() => {
            const result = irSimulatorService.calculateAllScenarios(data);
            
            if (result.success) {
                setScenarios(result.scenarios);
            } else {
                setError(result.error);
            }
            setLoading(false);
        }, 100);
    } catch (err) {
        console.error("Error in useIrSimulator:", err);
        setError(err.message);
        setLoading(false);
    }
  }, []);

  const exportSimulation = useCallback(() => {
    if (scenarios) {
      const exportData = irSimulatorService.exportSimulation(scenarios);
      console.log("Simulação Exportada:", exportData);
      return exportData;
    }
    return null;
  }, [scenarios]);

  return {
    scenarios,
    loading,
    error,
    calculateScenarios,
    exportSimulation
  };
}
