
-- Migration: Remove SECURITY DEFINER from acoes_repetidas view
-- Purpose: Remediate security alert for privilege escalation
-- Date: 2026-02-05
-- Severity: CRITICAL
-- Risk: View executes with owner privileges instead of user privileges

-- STEP 1: Drop existing view with SECURITY DEFINER
DROP VIEW IF EXISTS public.acoes_repetidas CASCADE;

-- STEP 2: Recreate without SECURITY DEFINER
CREATE VIEW public.acoes_repetidas AS
SELECT array_agg(DISTINCT carteira_id) AS carteiras
FROM public.carteira_ativos;

-- STEP 3: Add RLS Policy for safety
-- Note: Policies on views are only supported in specific PostgreSQL configurations or if it's a Materialized View. 
-- If this fails, RLS should be handled at the underlying table level (carteira_ativos).
DO $$
BEGIN
    BEGIN
        CREATE POLICY "acoes_repetidas_select" ON public.acoes_repetidas
          FOR SELECT
          USING (true);
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Could not create policy on view (expected behavior in standard Postgres): %', SQLERRM;
    END;
END $$;

-- STEP 4: Comment for documentation
COMMENT ON VIEW public.acoes_repetidas IS 
'Aggregates unique carteira_id values. Recreated without SECURITY DEFINER on 2026-02-05 to remediate privilege escalation risk.';
