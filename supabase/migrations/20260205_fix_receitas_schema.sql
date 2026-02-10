
-- Migration to fix schemas for Receitas and related financial tables
-- Handles creation of primeiros_passos and entendendo_despesas with robust checks

-- 1. Table: primeiros_passos
CREATE TABLE IF NOT EXISTS public.primeiros_passos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    fase_atual INTEGER DEFAULT 1,
    status_jornada TEXT DEFAULT 'iniciado',
    checklist JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT primeiros_passos_user_id_key UNIQUE (user_id)
);

-- Index for primeiros_passos
CREATE INDEX IF NOT EXISTS idx_primeiros_passos_user_id ON public.primeiros_passos(user_id);

-- RLS for primeiros_passos
ALTER TABLE public.primeiros_passos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own primeiros_passos" ON public.primeiros_passos;
CREATE POLICY "Users can view own primeiros_passos" 
    ON public.primeiros_passos FOR SELECT 
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own primeiros_passos" ON public.primeiros_passos;
CREATE POLICY "Users can insert own primeiros_passos" 
    ON public.primeiros_passos FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own primeiros_passos" ON public.primeiros_passos;
CREATE POLICY "Users can update own primeiros_passos" 
    ON public.primeiros_passos FOR UPDATE 
    USING (auth.uid() = user_id);

-- 2. Table: entendendo_despesas
CREATE TABLE IF NOT EXISTS public.entendendo_despesas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    fase_atual INTEGER DEFAULT 1,
    status_jornada TEXT DEFAULT 'iniciado',
    
    -- Expense Categories (Monthly Estimates)
    habitacao NUMERIC(10, 2) DEFAULT 0,
    alimentacao NUMERIC(10, 2) DEFAULT 0,
    transporte NUMERIC(10, 2) DEFAULT 0,
    saude NUMERIC(10, 2) DEFAULT 0,
    educacao NUMERIC(10, 2) DEFAULT 0,
    lazer NUMERIC(10, 2) DEFAULT 0,
    outras NUMERIC(10, 2) DEFAULT 0,
    
    detalhes_json JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT entendendo_despesas_user_id_key UNIQUE (user_id)
);

-- Index for entendendo_despesas
CREATE INDEX IF NOT EXISTS idx_entendendo_despesas_user_id ON public.entendendo_despesas(user_id);

-- RLS for entendendo_despesas
ALTER TABLE public.entendendo_despesas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own entendendo_despesas" ON public.entendendo_despesas;
CREATE POLICY "Users can view own entendendo_despesas" 
    ON public.entendendo_despesas FOR SELECT 
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own entendendo_despesas" ON public.entendendo_despesas;
CREATE POLICY "Users can insert own entendendo_despesas" 
    ON public.entendendo_despesas FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own entendendo_despesas" ON public.entendendo_despesas;
CREATE POLICY "Users can update own entendendo_despesas" 
    ON public.entendendo_despesas FOR UPDATE 
    USING (auth.uid() = user_id);

-- Trigger for updated_at (primeiros_passos)
DROP TRIGGER IF EXISTS update_primeiros_passos_modtime ON public.primeiros_passos;
CREATE TRIGGER update_primeiros_passos_modtime
    BEFORE UPDATE ON public.primeiros_passos
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger for updated_at (entendendo_despesas)
DROP TRIGGER IF EXISTS update_entendendo_despesas_modtime ON public.entendendo_despesas;
CREATE TRIGGER update_entendendo_despesas_modtime
    BEFORE UPDATE ON public.entendendo_despesas
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

COMMENT ON TABLE public.primeiros_passos IS 'Stores progress for the First Steps financial journey';
COMMENT ON TABLE public.entendendo_despesas IS 'Stores expense categorization and journey progress';
