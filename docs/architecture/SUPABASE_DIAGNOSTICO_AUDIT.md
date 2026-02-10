
# Relatório de Auditoria: Diagnóstico (Supabase)

**Data:** 2026-02-05
**Status:** ✅ Análise Estática Concluída | ⚠️ Execução de SQL Pendente

## 1. Análise de Estrutura e Conteúdo (AÇÃO 1.1)

### Resultado da Análise
*   **Tabela 'diagnostico':** ❌ NÃO EXISTE no schema público.
*   **Tabela 'diagnosticos_financeiros':** ✅ EXISTE.
*   **Possível Causa de Erro:** O código do cliente ou os scripts de teste estão referenciando `diagnostico` (singular/truncado) ou a tabela `diagnosticos_financeiros` possui registros duplicados para o mesmo cliente, causando erro em chamadas `.single()`.

#### Estrutura Confirmada ('diagnosticos_financeiros')
*   **Primary Key:** `id` (uuid)
*   **Foreign Keys:** `cliente_id` -> `clientes_safras(id)`
*   **Colunas Chave:** `status`, `percentual_conclusao`, `assessor_id`, `dados_pessoais` (jsonb).

---

## 2. Auditoria de Row Level Security (RLS) (AÇÃO 1.2)

### Status RLS
*   **Status:** ✅ ENABLED (Ativo) em `diagnosticos_financeiros`.

### Políticas Definidas (Policies)
1.  **Assessor vê diagnósticos atribuídos:**
    *   `SELECT` WHERE `auth.uid() = assessor_id`
2.  **Admin vê tudo:**
    *   `ALL` WHERE `is_admin() = true`
3.  **Cliente vê seu próprio diagnóstico:**
    *   `SELECT` WHERE `auth.uid() = cliente_id`
4.  **Cliente edita seu próprio diagnóstico:**
    *   `UPDATE` WHERE `auth.uid() = cliente_id`
5.  **Cliente insere seu próprio diagnóstico:**
    *   `INSERT` (Check: `true`)

---

## 3. Simulação de Consulta do Cliente (AÇÃO 1.3)

### Padrão de Erro PGRST116
O erro `PGRST116` (JSON object requested, multiple (or no) rows returned) ocorre tipicamente quando a aplicação executa:

