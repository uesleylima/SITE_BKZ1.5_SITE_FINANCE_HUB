# Relatório de Estrutura do Banco de Dados (Supabase)

## 1. Tabelas Existentes
Atualmente, o banco de dados possui as seguintes tabelas principais no schema `public`:

### Autenticação & Perfil
- **`users`**: Tabela de perfis públicos vinculada à autenticação.
  - Campos: `id` (FK), `email`, `full_name`, `phone`, `created_at`, `updated_at`.
  - Nota: A autenticação real é gerenciada pelo schema interno `auth` do Supabase.

### Funcionalidades do Usuário
- **`goals`**: Metas financeiras do usuário.
  - Campos: `target_amount`, `current_amount`, `goal_type`, etc.
- **`investments`**: Registro de investimentos manuais.
  - Campos: `asset_name`, `amount`, `investment_type`, etc.
- **`portfolio_preferences`**: Perfil de risco e preferências.
  - Campos: `risk_tolerance`, `investment_horizon`, `profile_type`.
- **`user_diagnostics`**: Dados de diagnósticos/wizards.
  - Campos: `data` (JSONB), `diagnostic_type`.

## 2. Estrutura de Schema Atual
- O sistema utiliza **Row Level Security (RLS)** para garantir que usuários acessem apenas seus próprios dados (`auth.uid() = user_id`).
- Não havia tabelas para gerenciamento de conteúdo (CMS) ou administração de oportunidades antes desta atualização.

## 3. Atualização Realizada: Tabela 'Opportunities'
Para atender à necessidade do Painel Administrativo ("Acelerador" e "Oportunidade do Momento"), foi criada a tabela **`opportunities`** com a seguinte estrutura:

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | UUID | Identificador único |
| `title` | TEXT | Título da oportunidade |
| `description` | TEXT | Descrição detalhada |
| `image_url` | TEXT | URL da imagem ou ícone |
| `type` | TEXT | Categoria ('acelerador', 'moment', etc) |
| `active` | BOOLEAN | Se está visível no sistema |
| `risk_level` | TEXT | Nível de risco (Baixo, Médio, Alto) |
| `entry_price` | TEXT | Preço de entrada sugerido |
| `target_price` | TEXT | Preço alvo |
| `stop_loss` | TEXT | Stop loss sugerido |
| `potential_return`| TEXT | Potencial de retorno (%) |
| `link` | TEXT | Link externo (opcional) |
| `created_at` | TIMESTAMP| Data de criação |

Esta tabela servirá como base para o Admin Panel.