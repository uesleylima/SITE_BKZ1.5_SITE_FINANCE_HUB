
# Resumo de Correção de Loops Infinitos e Autenticação

**Data:** 2026-02-05
**Objetivo:** Eliminar loops infinitos causados por dependências instáveis de hooks e listeners de autenticação.

## 1. Estatísticas
*   **Listeners de Auth Fixados:** 1 (Principal no `SupabaseAuthContext`)
*   **Dependências de Contexto Fixadas:** 2 (`NotificationContext`, `FabiContext`)
*   **Navegações Seguras:** 1 (`Login.jsx`)

## 2. Componentes Corrigidos

| Componente | Problema Original | Solução Aplicada |
| :--- | :--- | :--- |
| `SupabaseAuthContext` | `auth.onAuthStateChange` com dependências de função (`handleSession`) | Lógica movida para interno/refs, dependência setada para `[]` estrito. Adicionado logging. |
| `NotificationContext` | Recriação de subscriptions ao mudar objeto `user` | Dependência alterada para `user?.id` (primitivo estável). Adicionado flag `isMounted`. |
| `FabiContext` | Loop de inicialização se `currentSession` mudasse | Dependência alterada para `user?.id`. Flag `initAttempted` adicionada para prevenir re-execução. |
| `Login.jsx` | Navegação potencial em loop | Condicional `if (user?.id)` estrita antes de navegar. |

## 3. Validação Técnica
As alterações garantem que:
1.  O listener de autenticação do Supabase seja registrado **apenas uma vez** na montagem do app.
2.  Hooks que dependem do usuário não sejam re-executados se apenas metadados do usuário mudarem (apenas se ID mudar/logout).
3.  Componentes desmontados não tentem atualizar estado (erro "Can't perform a React state update on an unmounted component").

## 4. Próximos Passos
1.  Executar build de produção.
2.  Testar fluxo de Login/Logout manual.
3.  Verificar se o chat (Fabi) mantém histórico sem piscar/recarregar.
