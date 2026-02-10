
# Mapeamento de Loops Infinitos e Problemas de useEffect

**Data:** 2026-02-05
**Status:** Análise Inicial

## 1. Resumo da Análise
A análise do código identificou padrões de risco em hooks customizados e componentes administrativos. O problema mais comum encontrado foi a definição de funções dentro do corpo do componente (recriadas a cada renderização) sendo chamadas dentro de `useEffect` com dependências vazias (violando exhaustive-deps) ou omitidas, o que é uma "bomba-relógio" para loops infinitos se corrigido automaticamente por linters sem memoização prévia.

## 2. Ocorrências Identificadas

### A. `src/components/admin/BussolaDashboard.jsx`
*   **Linha:** 18-20
*   **Padrão:** `useEffect(() => { loadDashboardData(); }, [])`
*   **Problema:** `loadDashboardData` é definida dentro do componente sem `useCallback`.
*   **Risco:** Se a dependência `loadDashboardData` for adicionada ao array (para satisfazer linters), causará um **Loop Infinito** imediato, pois a função é recriada a cada renderização.
*   **Correção:** Memoizar `loadDashboardData` com `useCallback` ou mover para dentro do efeito.

### B. `src/hooks/useJornadaR1.js`
*   **Linha:** 27
*   **Padrão:** Dependência de objeto complexo `[user, ...]` no `useCallback`.
*   **Problema:** Se o objeto `user` do contexto de autenticação for recriado (mesmo com propriedades iguais), o `useCallback` gera uma nova referência, disparando o `useEffect` (Linha 68).
*   **Risco:** Re-renderizações desnecessárias ou loop se `useAuth` não for estável.
*   **Correção:** Depender de primitivos (`user?.id`) em vez do objeto inteiro.

### C. `src/hooks/useResumoFinanceiro.js`
*   **Linha:** 20
*   **Padrão:** `fetchData` dependente de `user` (objeto).
*   **Problema:** Mesmo do anterior. Dependência de objeto instável.
*   **Correção:** Alterar dependência para `user?.id`.

### D. `src/hooks/useSeuInvestimentosPhases.js`
*   **Linha:** 46
*   **Padrão:** `useEffect` chamando `loadData` (definida sem memoização).
*   **Problema:** `loadData` não é estável.
*   **Risco:** Loop infinito se `loadData` for adicionada às dependências.
*   **Correção:** Envolver `loadData` em `useCallback` e usar `user.id`.

## 3. Estratégia de Correção
1.  **Memoização:** Aplicar `useCallback` em todas as funções chamadas por efeitos.
2.  **Primitivos:** Substituir dependências de objetos (`user`) por seus identificadores únicos (`user.id`).
3.  **Cleanup:** Implementar padrão `isMounted` (ref) para evitar atualizações de estado em componentes desmontados (vazamento de memória).
4.  **Logging:** Adicionar hook de monitoramento para validar correções.
