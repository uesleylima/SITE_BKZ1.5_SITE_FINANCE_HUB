# Relatório de Investigação da Estrutura do Projeto

**Data:** 2026-01-05
**Status:** Investigação Concluída
**Objetivo:** Mapeamento para implementação da Jornada R1 e Integrações.

---

## 1. Estrutura de Pastas e Arquivos

O projeto utiliza **Vite + React** com uma estrutura modular organizada por funcionalidades e domínios.

### Árvore Principal (`src/`)
- **`components/`**: O coração da UI.
  - `admin/`: Painéis administrativos (Dashboard, Criação de Usuários, Tabelas).
  - `financas/`: Componentes do módulo de finanças (Diagnóstico, Fluxo de Caixa).
  - `home/`: Widgets do Dashboard principal (Bússola, Resumo, Header).
  - `investments/`: Gestão de portfólio e ativos.
  - `metas/`: Cards e formulários de objetivos financeiros.
  - `rg/`: Componentes do "RG Financeiro" (Relatório consolidado).
  - `sidebar/`: Itens e lógica da navegação lateral.
  - `ui/`: Biblioteca de componentes base (shadcn/ui - botões, inputs, cards).
- **`pages/`**: Rotas da aplicação.
  - `Dashboard.jsx`: Tela principal.
  - `EntendendoVoce.jsx`: Formulário de perfil (Step-by-step).
  - `FinancasPessoais.jsx`: Dashboard financeiro detalhado.
  - `PrimeirosPassos.jsx`: Trilha inicial educativa.
  - `AdminPanel.jsx`: Área restrita.
- **`contexts/`**: Gestão de estado global.
  - `SupabaseAuthContext.jsx`: Autenticação e Sessão.
  - `FabiContext.jsx`: Estado do assistente IA (Fabi).
- **`services/`**: Camada de comunicação com Supabase/APIs.
  - `patrimonyService.js`, `metasService.js`, `fabiService.js`.
- **`lib/`**: Utilitários de infraestrutura.
  - `customSupabaseClient.js`: Cliente Supabase instanciado.

---

## 2. Análise dos Componentes Chave

### A. "Entendendo Você" (`src/pages/EntendendoVoce.jsx`)
- **Estrutura:** É uma página monolítica grande (~1147 linhas).
- **Lógica:** Gerencia um formulário multi-etapas (Wizard) para coletar perfil de risco e objetivos.
- **Estado:** Usa muito estado local (`useState`) para controlar as respostas antes de enviar ao banco.
- **Ponto de Atenção:** Ideal para ser refatorado em componentes menores para a Jornada R1.

### B. "Diagnóstico Financeiro" (`src/components/financas/DiagnosticSection.jsx`)
- **Estrutura:** Componente focado em *inputs* financeiros (Renda vs Despesas).
- **Dados:** Lê e escreve na tabela `financas_pessoais`.
- **Lógica:** Calcula "Sobra Mensal" e "Taxa de Poupança" em tempo real no frontend.

### C. "Primeiros Passos" (`src/pages/PrimeirosPassos.jsx`)
- **Estrutura:** Página de "Onboarding" com grids de opções educativas.
- **Navegação:** Atua mais como um hub de redirecionamento para outras áreas.

---

## 3. Banco de Dados (Supabase)

O banco é Relacional (PostgreSQL) gerido pelo Supabase.

### Tabelas Principais para Jornada R1:
1.  **`users`**: Tabela espelho do `auth.users`.
2.  **`financas_pessoais`**: Dados vitais (Receita, Custo de Vida, Capacidade de Poupança).
    - *Colunas:* `receita_mensal`, `custo_vida_mensal`, `observacoes` (JSON para detalhes).
3.  **`perfil_investidor`**: Resultado do teste de perfil (Conservador/Moderado/Agressivo).
4.  **`user_jornada_progress`**: Rastreia o progresso do usuário nas etapas (Crucial para a gamificação da R1).
5.  **`integrations`**: Tabela para armazenar tokens de serviços externos (Pipedrive, etc).
    - *Colunas:* `platform`, `access_token`, `refresh_token`.

### Segurança (RLS - Row Level Security)
- **Status:** ATIVO em quase todas as tabelas.
- **Política Padrão:** `Users can view own data` (baseado em `auth.uid()`).
- **Admin:** Existem políticas específicas para admins visualizarem dados de todos.

---

## 4. Autenticação e Segurança

- **Provedor:** Supabase Auth (Email/Senha).
- **Persistência:** Token JWT armazenado automaticamente pelo cliente Supabase (LocalStorage/Cookies).
- **Identificação:** O `user.id` (UUID) é a chave estrangeira central para todas as tabelas de dados.
- **Contexto:** `useAuth()` expõe o objeto `user` e função `signOut` para toda a app.

---

## 5. Roteamento (`react-router-dom` v6)

- **Arquivo Principal:** `src/App.jsx`.
- **Proteção:** Componente `<ProtectedRoute>` envolve todas as rotas privadas. Se não houver usuário logado, redireciona para `/login`.
- **Layout:** `DashboardLayout` envolve as páginas internas, fornecendo a Sidebar e TopBar.

---

## 6. Integrações (Pipedrive & Backend)

### Situação Atual
- **Backend:** Não existe um backend Node.js tradicional (Express). O projeto é "Serverless".
- **Lógica de Servidor:** Utiliza **Supabase Edge Functions** (pasta `supabase/functions/`).
- **Pipedrive:**
  - *Status:* Não há integração ativa visível no código frontend atual.
  - *Caminho:* A integração deve ser feita via **Edge Function** para proteger a API Key do Pipedrive. O frontend chamará a Edge Function, que se comunicará com o Pipedrive.

---

## 7. Plano de Ação para Jornada R1

Para implementar a Jornada R1, seguiremos este fluxo:

1.  **Banco de Dados:** Verificar se a tabela `user_jornada_progress` suporta os novos status da R1.
2.  **Frontend (Componentes):**
    - Criar `src/components/jornada/R1Progress.jsx` (Visualizador de etapas).
    - Criar `src/components/jornada/Steps/` (Componentes individuais para cada passo).
3.  **Integração Pipedrive:**
    - Criar tabela `pipedrive_sync_logs` (opcional, para auditoria).
    - Criar Edge Function `sync-pipedrive` no Supabase.
    - O frontend disparará essa função ao completar etapas críticas (ex: "Diagnóstico Concluído").
4.  **Painel Admin:**
    - Atualizar `AdminPanel.jsx` para ler o progresso da R1 dos usuários e mostrar em uma tabela.

---

**Observação:** O ambiente está pronto e maduro. A estrutura de componentes UI (shadcn) facilita muito a criação de novas interfaces rápidas e bonitas.