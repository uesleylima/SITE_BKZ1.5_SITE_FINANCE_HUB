# Análise Estrutural: ConfiguracoesCentralControle

**Arquivo Analisado:** `src/pages/Admin/ConfiguracoesCentralControleQueroInvestir.jsx`
*(Nota: O arquivo original `ConfiguracoesCentralControle.jsx` foi transformado em redirect na Fase 1. O conteúdo real de gestão de conteúdo reside neste arquivo e em seus irmãos).*

## 1. Estrutura de Seções
O componente atualmente foca na gestão de "Quero Investir" (Oportunidades de Investimento).
- **Header:** Título "Gerenciador de Oportunidades", Botão "Nova Oportunidade".
- **Filtros:** Categorias (Renda Fixa, Fundos, Renda Variável, etc.), Status (Ativo, Inativo), Busca.
- **Lista de Oportunidades:** Card para cada oportunidade com Título, Descrição, Tags, Ações (Editar, Excluir, Toggle Status).
- **Modal de Edição/Criação:** Formulário completo para `investment_opportunities`.

## 2. Componentes Internos Utilizados
- **UI Base:** `Card`, `Button`, `Input`, `Label`, `Select`, `Switch`, `Badge`, `Textarea` (shadcn/ui).
- **Ícones:** `Plus`, `Search`, `Filter`, `Edit`, `Trash2`, `Save`, `X`, `CheckCircle`, `AlertTriangle` (Lucide React).
- **Feedback:** `useToast` (shadcn/ui).
- **Navegação:** `Navigate` (react-router-dom) - *Nota: Usado para proteção de rota ou redirecionamento.*

## 3. Funcionalidades e Features
- **CRUD Completo:** Criar, Ler, Atualizar, Deletar oportunidades de investimento.
- **Upload de Imagens:** Integração com Supabase Storage (`opportunity-uploads`).
- **Filtragem:** Filtro client-side por categoria e busca textual.
- **Toggle de Ativação:** Ativar/Desativar oportunidade rapidamente.
- **Gestão de Tags:** Adicionar/Remover tags dinamicamente.

## 4. Tabelas Supabase Acessadas
- `investment_opportunities` (Principal)
- `opportunity_uploads` (Storage Bucket)

## 5. Imports e Dependências
- `React`, `useState`, `useEffect`
- `supabase` (client customizado)
- Componentes UI do `@/components/ui/*`
- Ícones do `lucide-react`