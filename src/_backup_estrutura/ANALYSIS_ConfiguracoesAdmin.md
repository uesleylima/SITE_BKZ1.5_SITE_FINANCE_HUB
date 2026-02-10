# Análise Estrutural: ConfiguracoesAdmin (Original)

**Arquivo Analisado:** `src/components/Admin/ConfiguracoesAdmin.jsx`

## 1. Estrutura de Seções
O componente gerencia configurações sistêmicas globais.
- **Tabs de Navegação:**
  - **Geral:** Identidade da Plataforma (Nome, URL, Timezone).
  - **Email (SMTP):** Host, Porta, Usuário, Senha (UI apenas, backend serverless geralmente lida com isso de outra forma, mas os campos existem).
  - **Segurança:** MFA, Session Timeout.
  - **Backup:** Status e ações manuais (simuladas ou reais via edge functions).

## 2. Componentes Internos Utilizados
- **UI Base:** `Card`, `Button`, `Input`, `Label`, `Tabs`, `Switch`, `Separator`, `Badge` (shadcn/ui).
- **Ícones:** `Globe`, `Mail`, `Lock`, `Database`, `Save`, `Server` (Lucide React).
- **Feedback:** `useToast`.
- **Layout:** `AdminTopBar` (Opcional via prop `hideTopBar`).

## 3. Funcionalidades e Features
- **Gestão de Chave-Valor:** Leitura e escrita na tabela `admin_settings`.
- **UI de Configuração:** Formulários para parâmetros do sistema.

## 4. Tabelas Supabase Acessadas
- `admin_settings` (Colunas: `key`, `value`, `updated_at`).

## 5. Imports e Dependências
- `React`, `useState`, `useEffect`
- `supabase` (client customizado)
- Componentes UI do `@/components/ui/*`
- Ícones do `lucide-react`