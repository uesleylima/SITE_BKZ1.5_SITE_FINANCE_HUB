# Relatório de Auditoria e Estrutura Admin - Fase 0
**Data:** 2026-01-23
**Responsável:** Hostinger Horizons

## 1. Mapeamento: Central de Controle
**Arquivo Principal:** `src/pages/Admin/ConfiguracoesCentralControle.jsx`
**Rota:** `/configuracoes/central-controle` (Definida em `src/App.jsx`)

**Componentes Importados:**
- `ConfiguracoesCentralControleQueroInvestir` (Gerenciador de Oportunidades)
- `ConfiguracoesCentralControleRendaVariavel` (Gerenciador de Trade)
- `Button` (shadcn/ui)
- `motion` (framer-motion)

**Rotas Internas/Navegação:**
- Gerencia estado local `activeSection`: 'quero-investir', 'renda-variavel', 'usuarios', 'relatorios'.
- Botão "Voltar" usa `navigate(-1)`.

**Chamadas Supabase (via Sub-componentes):**
- **Quero Investir:** Tabela `investment_opportunities` (CRUD), `opportunity_uploads`.
- **Renda Variável:** Tabela `rv_oportunidades`.

**Funcionalidades:**
- Gestão de conteúdo de Investimentos (Oportunidades, Categorias).
- Gestão de conteúdo de Renda Variável (Day Trade, Swing Trade).
- (Futuro) Gestão de Usuários e Relatórios.

---

## 2. Mapeamento: Configurações
**Arquivo Principal (Página):** `src/pages/Admin/ConfiguracoesAdmin.jsx`
**Arquivo Principal (Formulário):** `src/components/Admin/ConfiguracoesAdmin.jsx`
**Rota:** `/admin/configuracoes` (Definida em `src/App.jsx`)

**Componentes Importados (Página Wrapper):**
- `GerenciadorLogo` (Upload de imagens)
- `ConfiguracoesAdminOriginal` (Alias para o componente de formulário)
- `AdminTopBar`

**Componentes Importados (Formulário Interno):**
- `configuracoesService` (Serviço de API)

**Chamadas Supabase:**
- Tabela `admin_settings` (Leitura/Escrita de chave-valor: appName, smtpHost, etc).
- Tabela `company_settings` (via GerenciadorLogo).
- Bucket `logos` (via GerenciadorLogo).

**Funcionalidades:**
- Identidade Visual (Logo).
- Configurações de Sistema (SMTP, Timezone, Segurança).
- Abas de navegação: Logo, Geral, Cores (Disabled), Textos (Disabled).

---

## 3. Identificação de Duplicidades e Sobreposições

### A. Estrutural vs Funcional
Não há duplicidade direta de *código* (copy-paste), mas há uma **fragmentação de navegação** severa entre `AdminPanel.jsx` e as páginas reais.

| Item | Localização 1 (Hub/Menu) | Localização 2 (Implementação Real) | Status |
|------|--------------------------|------------------------------------|--------|
| **Central Admin** | `src/pages/AdminPanel.jsx` (Rota `/admin`) | N/A | **Hub Central** |
| **Quero Investir** | Link em `AdminPanel` aponta para `/admin/quero-investir` (Placeholder) | `src/pages/Admin/ConfiguracoesCentralControle.jsx` (Aba 'Quero Investir') | **Desconectado** |
| **Config. Sistema**| Link em `AdminPanel` aponta para `/admin/configuracoes` | `src/pages/Admin/ConfiguracoesAdmin.jsx` | **Correto** |
| **Renda Variável** | Link em `AdminPanel` aponta para `/admin/acelerador-investimentos` (Placeholder) | `src/pages/Admin/ConfiguracoesCentralControle.jsx` (Aba 'Renda Variável') | **Desconectado** |

### B. Confusão de Nomenclatura
- `ConfiguracoesAdmin.jsx` (Página) vs `ConfiguracoesAdmin.jsx` (Componente): Risco de import circular ou confusão na manutenção.
- "Central de Controle" vs "Admin Panel": Ambos tentam ser o painel principal.

---

## 4. Definição de Canônicos (Produção)

| Componente/Funcionalidade | Caminho Canônico (Manter) | Caminho Obsoleto/Ajustar | Ação Recomendada |
|---------------------------|---------------------------|--------------------------|------------------|
| **Hub de Navegação** | `src/pages/AdminPanel.jsx` | N/A | Atualizar links internos para apontar para os canônicos. |
| **Gestão de Investimentos** | `src/pages/Admin/ConfiguracoesCentralControle.jsx` | Rotas `/admin/quero-investir` (AdminPlaceholderPage) | Redirecionar link do Hub para a Central de Controle. |
| **Config. Sistema** | `src/pages/Admin/ConfiguracoesAdmin.jsx` | N/A | Manter como está. Refatorar nome do componente interno. |
| **Formulário Config** | `src/components/Admin/ConfiguracoesAdmin.jsx` | N/A | Renomear para `SystemSettingsForm.jsx` para evitar colisão de nome. |

---

## 5. Análise de Imports (Dependências)

**1. `src/components/Admin/ConfiguracoesAdmin.jsx`**
- Importado por: `src/pages/Admin/ConfiguracoesAdmin.jsx`
- Status: **CRÍTICO**. Não remover. Apenas renomear.

**2. `src/pages/Admin/ConfiguracoesCentralControle.jsx`**
- Importado por: `src/App.jsx`
- Status: **CRÍTICO**. É a implementação real da gestão de conteúdo.

**3. `src/components/admin/AdminPlaceholderPage.jsx`**
- Importado por: `src/pages/AdminPanel.jsx`
- Status: **SECUNDÁRIO**. Usado para rotas que ainda não têm implementação real.

---

## 6. Plano de Ação (Próximos Passos)

1.  **Consolidar Rotas:** Alterar `AdminPanel.jsx` para que o card "Quero Investir" aponte para `/configuracoes/central-controle` em vez de `/admin/quero-investir`.
2.  **Unificar UX:** Padronizar o TopBar entre `ConfiguracoesCentralControle` e `ConfiguracoesAdminPage` (ambos já usam variantes de TopBar, mas com estilos levemente diferentes).
3.  **Refatoração de Arquivos:** Renomear `src/components/Admin/ConfiguracoesAdmin.jsx` para `src/components/Admin/SystemSettingsForm.jsx` para clareza.