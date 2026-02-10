-- Additions for Financial Tracking

CREATE TABLE IF NOT EXISTS acompanhamento_mensal (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  mes DATE NOT NULL,
  
  -- Totals for quick analytics
  total_receitas DECIMAL(15,2) DEFAULT 0,
  total_gastos DECIMAL(15,2) DEFAULT 0,
  geracao_caixa DECIMAL(15,2) DEFAULT 0,
  percentual_geracao DECIMAL(5,2) DEFAULT 0,
  
  -- Detailed category breakdowns (Optional but good for analytics)
  receitas_fixas DECIMAL(15,2) DEFAULT 0,
  receitas_variaveis DECIMAL(15,2) DEFAULT 0,
  receitas_extraordinarias DECIMAL(15,2) DEFAULT 0,
  receitas_futuras DECIMAL(15,2) DEFAULT 0,
  
  gastos_fixos DECIMAL(15,2) DEFAULT 0,
  gastos_variaveis DECIMAL(15,2) DEFAULT 0,
  gastos_financeiros DECIMAL(15,2) DEFAULT 0,
  gastos_urgencia DECIMAL(15,2) DEFAULT 0,
  
  -- Full JSON State Storage
  dados JSONB,

  criada_em TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  atualizada_em TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  UNIQUE(user_id, mes)
);

CREATE INDEX IF NOT EXISTS idx_acompanhamento_mensal_user_mes ON acompanhamento_mensal(user_id, mes);

-- RLS Policies
ALTER TABLE acompanhamento_mensal ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own monthly data" 
  ON acompanhamento_mensal FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own monthly data" 
  ON acompanhamento_mensal FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own monthly data" 
  ON acompanhamento_mensal FOR UPDATE 
  USING (auth.uid() = user_id);