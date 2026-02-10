
# Relatório de Auditoria Fase 1 - Estrutura e Codebase

**Data:** 03/02/2026
**Status:** Análise Inicial Completa

## 1. Componentes Órfãos (Ação 1.1)
Análise baseada na ausência de importações explícitas no `App.jsx` e padrões de nomenclatura que sugerem desuso em favor de novas implementações.

| Componente | Caminho | Status | Observação |
|---|---|---|---|
| AcoesRepetidas | `src/components/AcoesRepetidas.jsx` | 🔴 Órfão | Funcionalidade não mapeada em rotas ativas. |
| CardBackupCadastro | `src/components/Admin/CardBackupCadastro.jsx` | 🟡 Provável Órfão | Componente legado da pasta `Admin/`. |
| GerenciadorLogo | `src/components/Admin/GerenciadorLogo.jsx` | 🔴 Órfão | Substituído por `src/components/admin/LogoUpload.jsx`. |
| GerenciarClientesSafras | `src/components/Admin/GerenciarClientesSafras.jsx` | 🟡 Provável Órfão | Funcionalidade migrada para admin dashboard novo. |
| GerenciarFases | `src/components/Admin/GerenciarFases.jsx` | 🔴 Órfão | Gestão de fases agora é via `JornadaR1`. |
| GerenciarJornadasR1 | `src/components/Admin/GerenciarJornadasR1.jsx` | 🟡 Provável Órfão | Verificação necessária se é usado dentro de `AdminCentralControle`. |
| PrimeirosPassos (Comp) | `src/components/Admin/PrimeirosPassos.jsx` | 🔴 Órfão | Conflito com página `src/pages/PrimeirosPassos.jsx`. |

## 2. Duplicatas Funcionais (Ação 1.2)
Identificação crítica de pastas duplicadas com case-sensitivity diferente e implementações concorrentes.

### Pastas Duplicadas
*   **Admin vs admin**:
    *   `src/components/Admin/` (Legado): Contém componentes antigos (`ConfiguracoesAdmin.jsx`, `AdminDashboard.jsx`).
    *   `src/components/admin/` (Novo): Contém componentes modernos (`AdminDashboard.jsx`, `AdminLayout.jsx`).
    *   **Ação Recomendada:** Migrar tudo para `src/components/admin/` (lowercase) e eliminar `Admin/`.

*   **Fabi vs fabi**:
    *   `src/components/Fabi/` (Legado): `FabiChat.jsx`, `FabiChatModal.jsx`.
    *   `src/components/fabi/` (Novo/Ativo): `FabiChat.jsx`, `FabiWidget.jsx`.
    *   **Status no App.jsx:** O projeto usa `src/components/fabi/`. A pasta `Fabi` deve ser removida.

### Componentes/Hooks Concorrentes
| Recurso A (Legado/Alternativo) | Recurso B (Oficial/Novo) | Análise |
|---|---|---|
| `AdminDashboard.jsx` (Admin) | `AdminCentralControle.jsx` (Novo) | `AdminCentralControle` é a rota oficial no App.jsx. |
| `useResumoFinanceiro.js` | `useResumoConsolidadoR1.js` | Redundância de lógica de cálculo. `ConsolidadoR1` parece ser a versão da Jornada. |
| `useJornadaR1.js` | `useJornadaNavigation.js` | Possível sobreposição de lógica de navegação vs estado. |
| `PrimeirosPassos.jsx` | `PrimeirosPassosReorganized.jsx` | Versão reorganizada deve substituir a original. |

## 3. Dependências Críticas (Ação 1.3)
Arquivos centrais que, se removidos, quebram a aplicação inteira.

1.  **Contextos:**
    *   `src/contexts/SupabaseAuthContext.jsx`: Usado em `App.jsx`, hooks de dados, proteção de rotas.
    *   `src/contexts/ThemeContext.jsx`: Base de estilização.
    *   `src/contexts/NotificationContext.jsx`: Sistema de feedback do usuário.

2.  **Hooks:**
    *   `src/hooks/useEntendendoVoce.js`: Core da Jornada R1 Fase 1.
    *   `src/hooks/useDebounce.js`: Utilitário essencial para performance de inputs.

3.  **Services:**
    *   `src/lib/customSupabaseClient.js`: Ponto único de conexão com Backend.
    *   `src/services/seuInvestimentosService.js`: Gerenciador de estado da Fase 2.

## 4. Status da Pasta `_backup_estrutura` (Ação 1.4)
*   **Conteúdo:** Documentação antiga (`.md`), manifests de migração e pastas de arquivos removidos (`REMOVED_FILES_...`).
*   **Uso:** Nenhuma importação detectada no `src/App.jsx` ou componentes principais apontando para esta pasta.
*   **Veredito:** **SEGURO PARA DELEÇÃO**. A pasta serve apenas como histórico e não afeta o runtime.

## 5. Documentação Duplicada (Ação 1.5)
Há uma dispersão de arquivos de documentação.

*   **Raiz:** `ADMIN_PANEL_GUIDE.md`, `ROADMAP.md`, `PRODUCTION_GUIDE.md`.
*   **Docs:** `docs/FABI_SETUP.md`, `docs/INTEGRATION_CHECKLIST.md`.
*   **Backup:** `src/_backup_estrutura/ANALYSIS_*.md`.
*   **Duplicatas:** `src/PROJECT_STRUCTURE_REPORT.md` vs `src/SCHEMA_REPORT.md` (conteúdo sobreposto).

## 6. Services por Domínio (Ação 1.6)
Estrutura atual é plana (`src/services/`). Recomendação de agrupamento:

*   **Pipedrive:** `pipedriveAPI.js`, `pipedriveActivityService.js`, `pipedriveConfig.js`, `pipedriveNotifications.js`, `testarConexaoPipedrive.js`, `validadorPipedrive.js`.
*   **IR Inteligente:** `irDeliveryService.js`, `irDocumentService.js`, `irInteligente.js`, `irOpportunitiesService.js`, `irRuleEngine.js`, `irSimulatorService.js`.
*   **Jornada R1:** `jornadaR1Service.js`, `understandingYouService.js`, `seuInvestimentosService.js`, `resumoFinanceiroService.js`.
*   **Admin/System:** `adminService.js`, `adminAnalyticsService.js`, `configuracoesService.js`, `loggerService.js`, `errorHandler.js`.
*   **External Providers:** `whatsappService.js`, `socialMediaService.js`, `providers/*.js`.

## 7. Hooks por Domínio (Ação 1.7)
Estrutura atual é plana (`src/hooks/`). Recomendação de agrupamento:

*   **Dados R1:** `useEntendendoVoce.js`, `useSeuInvestimentosPhases.js`, `useUnderstandingYouData.js`, `useJornadaR1.js`.
*   **Cálculos/Reconciliação:** `useCalculosEntendendoVoce.js`, `usePatrimonioReconciliation.js`, `useReceitaReconciliation.js`.
*   **IR:** `useIrDelivery.js`, `useIrDocuments.js`, `useIrInteligente.js`, `useIrOpportunities.js`, `useIrSimulator.js`.
*   **UI/UX:** `useDebounce.js`, `useScrollDirection.js`, `useSidebarState.js`.

## 8. Contextos (Ação 1.8)
Conflito detectado entre pastas `src/context/` e `src/contexts/`.

*   **Oficial:** `src/contexts/` (Contém `SupabaseAuthContext`, `ThemeContext`, `NotificationContext`, `FabiContext`).
*   **Legado:** `src/context/` (Contém `AuthContext.jsx` - provavelmente implementação antiga sem Supabase ou versão mock).
*   **Ação:** Validar se `src/context/AuthContext.jsx` é usado em algum lugar (provavelmente não) e deletar a pasta `src/context/`.

## 9. Páginas Órfãs (Ação 1.9)
Páginas existentes em `src/pages/` mas não roteadas em `src/App.jsx`.

| Página | Status | Ação |
|---|---|---|
| `AdminCarteiras.jsx` | Órfã | Verificar se foi substituída por módulo interno. |
| `AdminPanel.jsx` | Órfã | Substituída por `AdminCentralControle`. |
| `AdminUserCreation.jsx` | Órfã | Funcionalidade deve estar dentro do dashboard admin. |
| `Administracao/AdministracaoContainer.jsx` | Órfã | Pasta `Administracao` parece ser legado de `Admin/`. |
| `Dashboard.jsx` | **Ativa** | Rota `/dashboard`. |
| `Login.jsx` | **Ativa** | Rota `/login`. |

## 10. Recomendações para Fase 2

1.  **Limpeza Imediata:**
    *   Deletar pasta `src/_backup_estrutura/`.
    *   Deletar pasta `src/context/` (após confirmação final).
    *   Deletar pasta `src/components/Admin/` e `src/components/Fabi/` (migrando arquivos úteis para as versões lowercase).

2.  **Consolidação de Admin:**
    *   Centralizar todas as rotas de admin sob um layout unificado em `src/components/admin/AdminLayout.jsx`.
    *   Remover páginas órfãs (`AdminPanel.jsx`, etc).

3.  **Refatoração de Services e Hooks:**
    *   Não mover arquivos fisicamente ainda (para não quebrar imports), mas criar indexadores (ex: `src/services/ir/index.js`) que exportam os serviços legados, permitindo refatoração gradual dos imports.

4.  **Padronização:**
    *   Enforce PascalCase para Componentes e camelCase para hooks/services/utils.
    *   Adotar `src/components/ui/` (shadcn) como fonte única de verdade para componentes base.
