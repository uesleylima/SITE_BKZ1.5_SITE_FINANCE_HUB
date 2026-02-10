# Estrutura Canônica do Admin - Fase 2
**Data:** 2026-01-23
**Status:** Preparação para Consolidação

## 1. Página Canônica
- **Arquivo:** `src/pages/Admin/ConfiguracoesAdmin.jsx` (Referenciado no prompt como `Configuracoes.jsx`)
- **Rota:** `/admin/configuracoes`
- **Função:** Hub Central de Administração

## 2. Alias / Redirect
- **Arquivo:** `src/pages/Admin/ConfiguracoesCentralControle.jsx` (Referenciado no prompt como `CentralDeControle.jsx`)
- **Rota:** `/configuracoes/central-controle`
- **Comportamento:** Redirecionamento automático (`replace`) para `/admin/configuracoes`.

## 3. Componentes Consolidados (Planejamento FASE 2)
Os seguintes módulos serão integrados em `ConfiguracoesAdmin.jsx`:
- **Quero Investir:** Gestão de oportunidades de investimento.
- **Renda Variável:** Gestão de trades e recomendações.
- **Configurações Gerais:** Identidade visual, SMTP, etc (já existente).

## 4. Seções Finais após FASE 2
A estrutura interna de `ConfiguracoesAdmin.jsx` deverá conter:
1.  Tab/Seção: **Geral** (Configurações do Sistema)
2.  Tab/Seção: **Investimentos** (Antigo "Quero Investir")
3.  Tab/Seção: **Trade** (Antigo "Renda Variável")

## 5. Comportamento da Sidebar
- **Central de Controle:** O link permanece, mas ao clicar, o usuário é redirecionado para a tela unificada.
- **Configurações:** Abre a mesma tela unificada.
- **Futuro:** Um dos links poderá ser removido ou renomeado para "Gestão Geral".

## 6. Status Supabase
- **Tabelas:** `investment_opportunities`, `rv_oportunidades`, `admin_settings`.
- **Status:** Nenhuma migração ou alteração de schema necessária para o redirecionamento. Acesso aos dados permanece inalterado.

## 7. Status Tracking
- [x] Redirect criado em `ConfiguracoesCentralControle.jsx`
- [x] Documentação Canônica criada
- [ ] Consolidação visual em `ConfiguracoesAdmin.jsx` (Próxima Etapa)