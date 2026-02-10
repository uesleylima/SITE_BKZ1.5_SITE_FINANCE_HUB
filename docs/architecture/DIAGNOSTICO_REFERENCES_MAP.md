
# Mapeamento de Referências: 'diagnostico' (Singular)

**Data:** 2026-02-05
**Escopo:** Busca global por referências incorretas à tabela `diagnostico`.

## 1. Resumo Executivo
*   **Total de Referências Encontradas:** 3
*   **Arquivos Afetados:** 1
*   **Status:** ⚠️ CRÍTICO (Tabela inexistente referenciada em serviço core)
*   **Breakdown:**
    *   Services: 1 (`src/services/diagnosticService.js`)
    *   Componentes: 0
    *   Páginas: 0

## 2. Referências por Tipo (Detalhado)

### A. Tabela Incorreta (`from('diagnostico')`)
| Arquivo | Linha (Estimada) | Contexto | Função Afetada | Impacto |
| :--- | :--- | :--- | :--- | :--- |
| `src/services/diagnosticService.js` | 12 | `supabase.from('diagnostico').select('*')` | `getByClienteId` | ❌ Erro 404/PGRST ao buscar diagnóstico |
| `src/services/diagnosticService.js` | 24 | `supabase.from('diagnostico').insert(...)` | `create` | ❌ Falha ao criar novo diagnóstico |
| `src/services/diagnosticService.js` | 35 | `supabase.from('diagnostico').update(...)` | `update` | ❌ Falha ao salvar edições |

### B. Referências em Strings/Comentários
*   Nenhuma ocorrência crítica encontrada em comentários TODO ou templates que afete a lógica.

## 3. Checklist de Substituição
- [x] `src/services/diagnosticService.js`: Substituir `from('diagnostico')` por `from('diagnosticos_financeiros')`

## 4. Tabela de Status
| Arquivo | Status Anterior | Ação Tomada | Status Atual | Data |
| :--- | :--- | :--- | :--- | :--- |
| `src/services/diagnosticService.js` | ❌ `from('diagnostico')` | Substituição completa do serviço | ✅ CORRIGIDO | 2026-02-05 |

---
*Relatório gerado automaticamente após análise estática do código.*
