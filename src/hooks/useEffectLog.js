
import { useEffect, useRef } from 'react';

/**
 * Hook para monitorar a execução de useEffects e identificar loops ou re-renderizações excessivas.
 * @param {string} componentName - Nome do componente para o log.
 * @param {Array} dependencies - Array de dependências do efeito monitorado.
 * @param {string} effectName - Identificador opcional para o efeito específico.
 */
export function useEffectLog(componentName, dependencies, effectName = 'Effect') {
  const previousDeps = useRef(dependencies);
  const renderCount = useRef(0);

  useEffect(() => {
    renderCount.current += 1;
    
    // Analisa quais dependências mudaram
    const changedDeps = dependencies.reduce((acc, dep, index) => {
      if (dep !== previousDeps.current[index]) {
        const oldValue = previousDeps.current[index];
        const type = typeof dep;
        // Tenta identificar se é mudança de referência de objeto/array
        const isReferenceChangeOnly = 
            type === 'object' && 
            dep !== null && 
            JSON.stringify(dep) === JSON.stringify(oldValue);

        acc[index] = {
          from: oldValue,
          to: dep,
          isReferenceChangeOnly
        };
      }
      return acc;
    }, {});

    if (Object.keys(changedDeps).length > 0 || renderCount.current === 1) {
      const timestamp = new Date().toLocaleTimeString();
      console.groupCollapsed(
        `%c[${componentName}] ${effectName} Run #${renderCount.current} @ ${timestamp}`,
        'color: #f59e0b; font-weight: bold;'
      );
      
      if (renderCount.current === 1) {
        console.log('Initial Mount');
      } else {
        console.log('Dependencies Changed:', changedDeps);
        Object.entries(changedDeps).forEach(([index, change]) => {
          if (change.isReferenceChangeOnly) {
             console.warn(`⚠️ Dependency at index ${index} changed reference but has same content (Possible Memoization Issue).`);
          }
        });
      }
      console.groupEnd();
    }

    previousDeps.current = dependencies;
  }, dependencies);
}
