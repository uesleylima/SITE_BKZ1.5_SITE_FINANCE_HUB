
CREATE TABLE IF NOT EXISTS public.receitas_complementares (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    descricao TEXT NOT NULL,
    valor_mensal NUMERIC(10, 2) NOT NULL CHECK (valor_mensal > 0),
    categoria TEXT NOT NULL,
    ativo BOOLEAN DEFAULT true,
    data_criacao TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    data_atualizacao TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_receitas_complementares_user_id ON public.receitas_complementares(user_id);
CREATE INDEX IF NOT EXISTS idx_receitas_complementares_ativo ON public.receitas_complementares(ativo);
CREATE INDEX IF NOT EXISTS idx_receitas_complementares_categoria ON public.receitas_complementares(categoria);

-- Enable RLS
ALTER TABLE public.receitas_complementares ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view own active receitas_complementares" 
    ON public.receitas_complementares FOR SELECT 
    USING (auth.uid() = user_id AND ativo = true);

CREATE POLICY "Users can insert own receitas_complementares" 
    ON public.receitas_complementares FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own receitas_complementares" 
    ON public.receitas_complementares FOR UPDATE 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own receitas_complementares" 
    ON public.receitas_complementares FOR DELETE 
    USING (auth.uid() = user_id);

-- Trigger for updated_at
DROP TRIGGER IF EXISTS update_receitas_complementares_modtime ON public.receitas_complementares;
CREATE TRIGGER update_receitas_complementares_modtime
    BEFORE UPDATE ON public.receitas_complementares
    FOR EACH ROW
    EXECUTE FUNCTION public.update_data_atualizacao_column();
