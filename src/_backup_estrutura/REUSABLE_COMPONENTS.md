# Componentes Reutilizáveis e Mapeamento - Fase 3
**Data:** 2026-01-23
**Status:** Verificação de Fonte Única da Verdade

Este documento mapeia os componentes principais da área administrativa para garantir que não existem duplicações de lógica e que a consolidação está respeitando a arquitetura modular.

## 1. Componentes "Fonte Única da Verdade" (Single Source of Truth)

Estes componentes devem existir em apenas um local e serem importados onde necessário.

| Componente | Localização Canônica | Utilizado em | Status |
| :--- | :--- | :--- | :--- |
| **ConfiguracoesAdmin (UI/Logic)** | `src/components/Admin/ConfiguracoesAdmin.jsx` | `src/pages/Admin/ConfiguracoesAdmin.jsx` (Wrapper) | **Mantido** (Lógica de Settings) |
| **AdminPanel (Layout)** | `src/pages/AdminPanel.jsx` | `src/App.jsx` (Rota Pai) | **Mantido** (Container Principal) |
| **ConfiguracoesCentralControle (Redirect)** | `src/pages/Admin/ConfiguracoesCentralControle.jsx` | `src/App.jsx` (Rota Legada) | **Mantido como Alias** (Fase 1) |
| **ConfiguracoesConsolidadas (Hub)** | `src/components/Admin/ConfiguracoesConsolidadas.jsx` | `src/pages/Admin/ConfiguracoesAdmin.jsx` | **Novo Core** (Fase 2) |
| **Quero Investir (Content)** | `src/pages/Admin/ConfiguracoesCentralControleQueroInvestir.jsx` | `ConfiguracoesConsolidadas.jsx` | **Mantido** |
| **Renda Variável (Content)** | `src/pages/admin/ConfiguracoesCentralControleRendaVariavel.jsx` | `ConfiguracoesConsolidadas.jsx` | **Mantido** |

## 2. Componentes para Backup (Fase 5)

Arquivos que foram substituídos por redirecionamentos ou consolidações e serão movidos para `src/_backup_estrutura/` na Fase 5.

| Componente | Localização Atual | Motivo | Ação Futura (Fase 5) |
| :--- | :--- | :--- | :--- |
| **CentralDeControle (Redirect)** | `src/pages/Admin/ConfiguracoesCentralControle.jsx` | Substituído pela página consolidada. Atualmente serve apenas para redirecionar tráfego antigo. | Mover para `_backup_estrutura` |

## 3. Análise de Duplicidade

Foi realizada uma busca em toda a base de código por cópias destes arquivos.

- **ConfiguracoesAdmin:**
  - Existe `src/components/Admin/ConfiguracoesAdmin.jsx` (Componente UI/Form).
  - Existe `src/pages/Admin/ConfiguracoesAdmin.jsx` (Página/Rota).
  - *Análise:* Isso **não** é duplicata, é o padrão Container/Presenter. A página envolve o componente.
  
- **AdminPanel:**
  - Único arquivo encontrado em `src/pages/AdminPanel.jsx`.
  
- **ConfiguracoesCentralControle:**
  - Único arquivo encontrado em `src/pages/Admin/ConfiguracoesCentralControle.jsx`.

## 4. Próximos Passos

### Para Fase 4 (Validação Supabase)
- Validar se o componente consolidado lê/escreve corretamente nas tabelas `admin_settings`, `investment_opportunities` e `rv_oportunidades`.

### Para Fase 5 (Limpeza)
- Atualizar todas as importações que apontam para `ConfiguracoesCentralControle.jsx` para apontar diretamente para `ConfiguracoesAdmin.jsx` (Rota `/admin/configuracoes`).
- Mover fisicamente os arquivos marcados para backup.