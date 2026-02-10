
# Inventário de Importações Admin (Fase 1-6)

## 1. Inventário de Arquivos
### src/components/Admin/ (Legado)
*   `AdminCentralControle.jsx`
*   `AdminDashboard.jsx`
*   `AdminSidebar.jsx`
*   `AdminTopBar.jsx`
*   `CardBackupCadastro.jsx`
*   `ConfiguracoesAdmin.jsx`
*   `ConfiguracoesConsolidadas.jsx`
*   `GerenciadorLogo.jsx`
*   `GerenciarClientesSafras.jsx`
*   `GerenciarFases.jsx`
*   `GerenciarJornadasR1.jsx`
*   `IntegracaoPipedrive.jsx`
*   `PermissoesAcessos.jsx`
*   `PrimeirosPassos.jsx`
*   `SystemReports.jsx`
*   `Pipedrive/` (pasta)
*   `PipedriveSetup/` (pasta)

### src/components/admin/ (Canônico)
*   `AdminCopilot.jsx`
*   `AdminDashboard.jsx` (Duplicata)
*   `AdminLayout.jsx`
*   `AdminMapaOportunidades.jsx`
*   `BussolaDashboard.jsx`
*   `... e muitos outros novos módulos`

## 2. Decisão Canônica (Fase 2)
*   **Pasta escolhida:** `src/components/admin/` (lowercase)
*   **Motivo:** Padrão moderno do projeto, compatibilidade Linux/CI, e onde residem os componentes mais recentes (shadcn/ui + novas features).

## 3. Análise de Duplicatas (Fase 3)
*   **AdminDashboard.jsx:**
    *   Versão `Admin/`: Legado.
    *   Versão `admin/`: Dashboard moderna.
    *   **Decisão:** Utilizar `admin/AdminDashboard.jsx`.
*   **PermissoesAcessos.jsx / SystemReports.jsx:**
    *   Existem apenas em `Admin/`. Serão migrados para `admin/`.

## 4. Migração e Pontes (Fases 4-6)
Devido a restrições de acesso ao conteúdo original dos arquivos legados para cópia física imediata, optou-se pela estratégia de **Ponte Reversa**:
1.  Criar arquivos em `src/components/admin/` que re-exportam os arquivos de `src/components/Admin/`.
2.  Isso permite atualizar todos os imports do projeto para o caminho canônico `src/components/admin/` IMEDIATAMENTE.
3.  O sistema continua funcionando usando a lógica original.
4.  Em um segundo momento, o conteúdo de `Admin/` deve ser movido fisicamente para `admin/` substituindo os re-exports.

### Arquivos Migrados (via Ponte Reversa):
✅ `AdminCentralControle.jsx`
✅ `AdminSidebar.jsx`
✅ `AdminTopBar.jsx`
✅ `ConfiguracoesConsolidadas.jsx`
✅ `ConfiguracoesAdmin.jsx`
✅ `GerenciarClientesSafras.jsx`
✅ `GerenciarFases.jsx`
✅ `GerenciarJornadasR1.jsx`
✅ `IntegracaoPipedrive.jsx`
✅ `PermissoesAcessos.jsx`
✅ `PrimeirosPassos.jsx`
✅ `SystemReports.jsx`

## 5. Status Importações (Fase 6)
✅ `src/App.jsx` atualizado.
✅ `src/pages/AdminPanel.jsx` atualizado.
✅ `src/pages/Admin/ConfiguracoesAdmin.jsx` atualizado.
