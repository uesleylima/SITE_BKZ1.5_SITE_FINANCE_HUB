
# 🛡️ Análise e Remediação de Políticas RLS

**Data:** 2026-02-05
**Status:** Em Progresso
**Responsável:** Horizons Security Module

## 1. Análise de Tabelas e Vulnerabilidades

Abaixo listamos as tabelas identificadas com políticas inseguras (ex: `USING (true)` para INSERT/UPDATE ou permissões excessivas para usuários autenticados).

### Classificação de Dados
*   **TIPO A (Dados Privados):** Dados pertencentes a um usuário específico. Isolamento estrito (`user_id`).
*   **TIPO B (Configurações Compartilhadas/Admin):** Conteúdo gerido por Admins e lido por todos.
*   **TIPO C (Dados Públicos):** Dados de leitura pública irrestrita.

| Tabela | Tipo | Coluna Owner | Vulnerabilidade Atual | Ação Recomendada |
| :--- | :---: | :---: | :--- | :--- |
| `public.notifications` | **A** | `user_id` | Políticas duplicadas e permissões de sistema confusas. | Implementar CRUD estrito por `user_id`. |
| `public.system_alerts` | **A** | `user_id` | Mistura de acesso Admin/User e System. | Padronizar CRUD por `user_id` e Admin total. |
| `public.odd_opportunities` | **B** | N/A | Auth users can insert/update (qualquer user logado pode alterar). | Restringir escrita para Admins. Leitura pública. |
| `public.odd_trade_results` | **B** | N/A | Auth users can insert/update. | Restringir escrita para Admins. Leitura pública. |
| `public.osw_opportunities` | **B** | N/A | Auth users can insert/delete. | Restringir escrita para Admins. Leitura pública. |
| `public.osw_trade_results` | **B** | N/A | Auth users can insert/delete. | Restringir escrita para Admins. Leitura pública. |
| `public.safra_cards` | **B** | N/A | Auth users can insert/update. | Restringir escrita para Admins. Leitura pública. |
| `public.st_assets` | **B** | N/A | Auth users can update/delete. | Restringir escrita para Admins. Leitura pública. |
| `public.st_positions` | **B** | N/A | Auth users can insert/update. | Restringir escrita para Admins. Leitura pública. |
| `public.st_trade_results` | **B** | N/A | Auth users can insert/update. | Restringir escrita para Admins. Leitura pública. |
| `public.company_settings` | **B** | N/A | Auth insert/update (qualquer user altera config da empresa). | Restringir escrita para Admins. Leitura pública. |
| `public.video_settings` | **B** | N/A | Auth insert/update. | Restringir escrita para Admins. Leitura pública. |

## 2. Estratégia de Remediação

### Para Tabelas Tipo A (User-Specific)
*   **SELECT:** `auth.uid() = user_id`
*   **INSERT:** `auth.uid() = user_id` (ou System/Admin)
*   **UPDATE:** `auth.uid() = user_id`
*   **DELETE:** `auth.uid() = user_id`

### Para Tabelas Tipo B (Shared/Admin Managed)
*   **SELECT:** `true` (Público) ou `auth.role() = 'authenticated'`
*   **INSERT/UPDATE/DELETE:** `is_admin()` (Função personalizada de segurança)
*   *Nota:* O prompt solicitou `auth.uid() = user_id`, mas como essas tabelas não possuem coluna `user_id` e representam dados do sistema (recomendações de analistas), a segurança correta é **Admin Only Write**. Aplicar isolamento de usuário aqui tornaria os dados invisíveis para outros usuários, quebrando a funcionalidade de "Oportunidades do Dia".

## 3. Próximos Passos
1.  Executar migration para remover políticas antigas.
2.  Criar novas políticas granulares.
3.  Validar acesso Admin vs User.
