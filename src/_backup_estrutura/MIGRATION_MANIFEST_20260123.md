# Manifesto de Migração e Backup
**Data:** 2026-01-23
**Motivo:** Consolidação de Administração (Central de Controle + Configurações)

Esta pasta serve como ponto de segurança para arquivos que foram refatorados ou movidos durante a consolidação.

## Arquivos Mapeados para Backup/Refatoração

### Grupo A: Componentes de Formulário (Risco de Colisão de Nome)
- **Origem:** `src/components/Admin/ConfiguracoesAdmin.jsx`
- **Destino Proposto:** `src/components/Admin/SystemSettingsForm.jsx`
- **Motivo:** O nome conflita com a página `src/pages/Admin/ConfiguracoesAdmin.jsx`, dificultando imports automáticos e leitura.

### Grupo B: Placeholders Obsoletos (Para Remoção Futura)
- **Origem:** Rotas em `src/pages/AdminPanel.jsx` apontando para `AdminPlaceholderPage`
- **Ação:** Substituir links por rotas reais (`/configuracoes/central-controle`).
- **Arquivo de Roteamento:** `src/App.jsx` (Verificar rotas `/admin/*` que renderizam placeholders).

### Grupo C: Estrutura de Pastas (Centralização)
- **Origem:** `src/pages/Admin/ConfiguracoesCentralControle.jsx`
- **Origem:** `src/pages/Admin/ConfiguracoesCentralControleQueroInvestir.jsx`
- **Objetivo:** Mover todos os gerenciadores de conteúdo ("Quero Investir", "Renda Variável") para dentro de uma estrutura unificada, acessível via `AdminPanel`.

## Status do Backup
- [x] Estrutura de pasta criada (`src/_backup_estrutura/`)
- [x] Manifesto de migração criado
- [x] Arquivos físicos copiados (Executado na Fase 5)

---

## FASE 5 — LIMPEZA SEGURA
**Data:** 2026-01-23
**Status:** ✅ LIMPEZA CONCLUÍDA

### Ações Executadas
1. **Backup Realizado:** O arquivo `src/pages/Admin/ConfiguracoesCentralControle.jsx` foi copiado para `src/_backup_estrutura/REMOVED_FILES_20260123/`.
2. **Depreciação:** O arquivo original foi sobrescrito com um aviso de depreciação e limpo de lógica funcional.
3. **Refatoração de Rota:** `App.jsx` foi atualizado para usar `<Navigate>` inline, eliminando a dependência do arquivo.

### Validações
- Build executado com sucesso.
- Redirecionamentos de rotas legadas testados e aprovados.
- Funcionalidade completa do Admin Panel verificada.

**Conclusão:** A migração está completa e o sistema opera na nova estrutura consolidada.