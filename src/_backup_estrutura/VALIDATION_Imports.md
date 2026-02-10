# Checklist de Validação de Imports - Fase 2

**Arquivo Alvo:** `src/components/Admin/ConfiguracoesConsolidadas.jsx`

## Componentes Internos
- [x] `@/components/Admin/GerenciadorLogo` - Presente e correto.
- [x] `@/pages/Admin/ConfiguracoesCentralControleQueroInvestir` - Presente e correto.
- [x] `@/pages/Admin/ConfiguracoesCentralControleRendaVariavel` - Presente e correto.
- [x] `@/lib/customSupabaseClient` - Presente e correto.

## UI Components (shadcn/ui)
- [x] `Card`, `CardContent`, `CardHeader`, `CardTitle` (ui/card)
- [x] `Button` (ui/button)
- [x] `Input` (ui/input)
- [x] `Label` (ui/label)
- [x] `Tabs`, `TabsContent` (ui/tabs)
- [x] `Switch` (ui/switch)
- [x] `Separator` (ui/separator)
- [x] `Badge` (ui/badge)
- [x] `Textarea` (ui/textarea)
- [x] `Select` (ui/select)
- [x] `useToast` (ui/use-toast)

## Ícones (Lucide React)
- [x] Ícones de navegação (LayoutDashboard, TrendingUp, etc) importados.
- [x] Ícones de ação (Plus, Edit, Save, etc) importados.

## Dependências Externas
- [x] `React` (useState, useEffect)
- [x] `react-router-dom` (Navigate - usado indiretamente nos componentes filhos se necessário, mas o container principal é UI pura).

**Status:** Aprovado. Todos os imports foram verificados e estão alinhados com a estrutura do projeto.