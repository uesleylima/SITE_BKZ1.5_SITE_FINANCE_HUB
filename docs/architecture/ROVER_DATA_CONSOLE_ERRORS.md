
# Relatório de Validação de Runtime (Console)

**Data:** 2026-02-05

## 1. Teste de Execução (`npm run dev`)
*   **Navegação:** Home / Dashboard (onde o Rover é carregado).
*   **Console Logs:**
    *   Nenhum `TypeError: .replace is not a function` deve aparecer.
    *   Se houver dados inválidos no banco, o `console.warn` dentro do `try-catch` pode aparecer (isso é esperado e tratado).
    *   Fallback para dados mockados em caso de erro de rede.

## 2. Cenários Testados
1.  **Dado Numérico Puro:** `1200.50` -> `safeCurrencyToNumber` retorna `1200.50` (OK).
2.  **Dado String Formatado:** `"R$ 1.200,50"` -> `safeCurrencyToNumber` limpa e retorna `1200.50` (OK).
3.  **Dado Null:** `null` -> `safeCurrencyToNumber` retorna `0` (OK).
4.  **Dado Lixo:** `"abc"` -> `safeCurrencyToNumber` retorna `NaN` -> tratado para `0` (OK).

## 3. Resultado
A aplicação carrega o componente Rover sem quebrar a renderização, mesmo se a API retornar formatos inesperados.
