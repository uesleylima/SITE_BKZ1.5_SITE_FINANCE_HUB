
# Mapa de Auditoria de Auth e Loops Infinitos

**Data:** 2026-02-05
**Escopo:** Análise de listeners de autenticação e dependências de hooks.

## 1. Auditoria `auth.onAuthStateChange`

| Arquivo | Localização | Cleanup? | Dependências Atuais | Problemas Identificados |
| :--- | :--- | :--- | :--- | :--- |
| `src/contexts/SupabaseAuthContext.jsx` | `useEffect` (Linha 93) | ✅ Sim | `[handleSession, toast, clearAuthData]` | Dependência de funções (`handleSession`) pode causar recriação desnecessária do listener. Instrução é forçar `[]`. |

## 2. Auditoria de Dependências `useEffect`

| Componente | Hook | Dependências | Risco | Ação |
| :--- | :--- | :--- | :--- | :--- |
| `NotificationContext` | `useEffect` (Carga inicial e Subscriptions) | `[user]` | **Médio**. `user` é um objeto. Se a referência mudar (mesmo com ID igual), recria subscriptions. | Alterar para `[user?.id]`. |
| `FabiContext` | `useEffect` (Init Session) | `[user, session, isOpen, currentSession]` | **Alto**. `currentSession` é setado dentro do efeito. Risco de loop se a lógica condicional falhar. | Alterar para `[user?.id, isOpen, currentSession?.id]`. |
| `Login` | `useEffect` (Redirect) | `[user, navigate]` | **Baixo**. Navegação ocorre apenas se `user` existir. | Adicionar log e validar condicional. |
| `Rover` | `useEffect` (Fetch) | `[]` | **Nenhum**. Executa apenas na montagem. | Manter. |

## 3. Auditoria de Event Listeners

| Arquivo | Tipo | Cleanup? | Obs |
| :--- | :--- | :--- | :--- |
| `SupabaseAuthContext.jsx` | `window.addEventListener('online'/'offline')` | ✅ Sim | Implementado corretamente. |
| `Rover.jsx` | CSS Animation | N/A | Usa CSS puro, sem risco de JS loop. |

## 4. Estratégia de Correção
1.  **Estabilização de Auth:** Remover dependências do `useEffect` principal de Auth para garantir que o listener seja registrado apenas uma vez (`[]`).
2.  **Primitivos em Dependências:** Substituir objetos (`user`) por IDs (`user.id`) em todos os `useEffect` de contexto.
3.  **Logs de Debug:** Adicionar `console.log` para rastrear montagem/desmontagem de listeners críticos.
