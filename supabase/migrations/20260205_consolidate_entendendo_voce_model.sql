
-- Consolidation of 'entendendo_voce' model
-- This migration adds expense columns to the main table and removes the duplicate 'entendendo_despesas' table

-- 1. Add expense columns to public.entendendo_voce
ALTER TABLE public.entendendo_voce 
ADD COLUMN IF NOT EXISTS despesa_mensal_total NUMERIC(10, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS despesa_habitacao NUMERIC(10, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS despesa_alimentacao NUMERIC(10, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS despesa_transporte NUMERIC(10, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS despesa_saude NUMERIC(10, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS despesa_educacao NUMERIC(10, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS despesa_lazer NUMERIC(10, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS despesa_outras NUMERIC(10, 2) DEFAULT 0;

-- 2. Add comments explaining the purpose of these columns
COMMENT ON COLUMN public.entendendo_voce.despesa_mensal_total IS 'Total monthly expenses calculated from categories';
COMMENT ON COLUMN public.entendendo_voce.despesa_habitacao IS 'Monthly expenses for housing (rent, mortgage, utilities)';
COMMENT ON COLUMN public.entendendo_voce.despesa_alimentacao IS 'Monthly expenses for food and dining';
COMMENT ON COLUMN public.entendendo_voce.despesa_transporte IS 'Monthly expenses for transport (car, public transit, fuel)';
COMMENT ON COLUMN public.entendendo_voce.despesa_saude IS 'Monthly expenses for health (insurance, meds)';
COMMENT ON COLUMN public.entendendo_voce.despesa_educacao IS 'Monthly expenses for education';
COMMENT ON COLUMN public.entendendo_voce.despesa_lazer IS 'Monthly expenses for leisure and entertainment';
COMMENT ON COLUMN public.entendendo_voce.despesa_outras IS 'Other monthly expenses';

COMMENT ON TABLE public.entendendo_voce IS 'Single source of truth for user financial profile and expenses (Consolidated Model)';

-- 3. Drop the duplicate table public.entendendo_despesas if it exists
DROP TABLE IF EXISTS public.entendendo_despesas;

-- Verification queries (for manual execution if needed)
-- SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'entendendo_voce' AND column_name LIKE 'despesa_%';
-- SELECT to_regclass('public.entendendo_despesas'); -- Should be null
