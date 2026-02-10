
-- Fix for metas_financeiras policies ensuring idempotency

-- Create table if not exists (idempotent)
CREATE TABLE IF NOT EXISTS public.metas_financeiras (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL DEFAULT auth.uid(),
    titulo text NOT NULL,
    descricao text,
    valor_meta numeric NOT NULL,
    valor_atual numeric DEFAULT 0,
    prazo_meses integer NOT NULL,
    icone text,
    categoria text NOT NULL,
    status text DEFAULT 'active',
    data_conclusao timestamp with time zone,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    origem character varying,
    planning_item_id uuid,
    linked_at timestamp with time zone,
    prioridade integer,
    imagem_url text,
    data_alvo date,
    CONSTRAINT metas_financeiras_pkey PRIMARY KEY (id)
);

-- Enable RLS
ALTER TABLE public.metas_financeiras ENABLE ROW LEVEL SECURITY;

-- Drop policies if they exist to prevent errors during recreation
DROP POLICY IF EXISTS "Users can insert own metas" ON public.metas_financeiras;
DROP POLICY IF EXISTS "Users can view own metas" ON public.metas_financeiras;
DROP POLICY IF EXISTS "Users can update own metas" ON public.metas_financeiras;
DROP POLICY IF EXISTS "Users can delete own metas" ON public.metas_financeiras;

-- Create policies
CREATE POLICY "Users can insert own metas" ON public.metas_financeiras
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own metas" ON public.metas_financeiras
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own metas" ON public.metas_financeiras
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own metas" ON public.metas_financeiras
    FOR DELETE USING (auth.uid() = user_id);
