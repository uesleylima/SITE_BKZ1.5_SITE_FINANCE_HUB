export const MOCK_OPPORTUNITIES = [
  // Fundos de Investimento
  {
    id: 'f1',
    category: 'fundos',
    title: 'SAF SOBERANO INST FC RF SIMPLS',
    description: 'Fundo de Renda Fixa com alta liquidez e baixo risco, focado em títulos públicos.',
    tags: ['Renda Fixa', 'Baixo Risco', 'D+0'],
    priority: 10,
    highlight: true,
    metadata: {
      risk: 'Baixo',
      min_investment: 1000,
      return_12m: '13.2%',
      liquidity: 'D+0'
    }
  },
  {
    id: 'f2',
    category: 'fundos',
    title: 'SAF SPECIAL FICFI RF SIMPL',
    description: 'Gestão ativa em crédito privado high grade, buscando superar o CDI consistentemente.',
    tags: ['Crédito Privado', 'Médio Risco', 'D+1'],
    priority: 8,
    highlight: false,
    metadata: {
      risk: 'Médio',
      min_investment: 5000,
      return_12m: '14.5%',
      liquidity: 'D+1'
    }
  },
  
  // Renda Fixa
  {
    id: 'rf1',
    category: 'renda-fixa',
    title: 'CDB Banco Safra 2026',
    description: 'Certificado de Depósito Bancário com taxa prefixada garantida pelo FGC.',
    tags: ['Prefixado', 'FGC', 'Longo Prazo'],
    priority: 9,
    highlight: true,
    metadata: {
      risk: 'Baixo',
      rate: '11.5% a.a.',
      maturity: '2026-12-01'
    }
  },
  {
    id: 'rf2',
    category: 'renda-fixa',
    title: 'LCI Habitação Verde',
    description: 'Isento de IR para pessoa física, lastro em crédito imobiliário sustentável.',
    tags: ['Isento IR', 'IPCA+', 'Sustentável'],
    priority: 7,
    highlight: false,
    metadata: {
      risk: 'Baixo',
      rate: 'IPCA + 5.2%',
      maturity: '2025-06-15'
    }
  },

  // Ações
  {
    id: 'eq1',
    category: 'acoes-opcoes-futuros',
    title: 'Carteira Top Dividendos',
    description: 'Seleção de empresas maduras com histórico consistente de pagamento de proventos.',
    tags: ['Dividendos', 'Blue Chips', 'Longo Prazo'],
    priority: 8,
    highlight: true,
    metadata: {
      risk: 'Alto',
      dividend_yield: '8.5%',
      sector: 'Diversos'
    }
  },
  {
    id: 'eq2',
    category: 'acoes-opcoes-futuros',
    title: 'Small Caps Growth',
    description: 'Empresas de menor capitalização com alto potencial de valorização.',
    tags: ['Crescimento', 'Volatilidade', 'Oportunidade'],
    priority: 6,
    highlight: false,
    metadata: {
      risk: 'Muito Alto',
      potential: '+25%',
      sector: 'Tecnologia/Varejo'
    }
  },

  // COE
  {
    id: 'coe1',
    category: 'coe',
    title: 'COE Proteção Dólar Bidirecional',
    description: 'Ganhe na alta ou na baixa do dólar com capital protegido no vencimento.',
    tags: ['Capital Protegido', 'Câmbio', 'Estruturado'],
    priority: 7,
    highlight: true,
    metadata: {
      risk: 'Médio',
      term: '2 anos',
      min_investment: 10000
    }
  },

  // Ofertas Públicas
  {
    id: 'ipo1',
    category: 'ofertas-publicas',
    title: 'IPO Tech Solutions SA',
    description: 'Reserva para oferta pública inicial de ações da líder em IA na América Latina.',
    tags: ['IPO', 'Renda Variável', 'Inovação'],
    priority: 9,
    highlight: true,
    metadata: {
      risk: 'Alto',
      period: 'Reservas até 15/10',
      type: 'Ações'
    }
  },

  // Tesouro Direto
  {
    id: 'td1',
    category: 'tesouro-direto',
    title: 'Tesouro Selic 2029',
    description: 'Título pós-fixado que acompanha a taxa básica de juros. Ideal para reserva de emergência.',
    tags: ['Segurança', 'Liquidez Diária', 'Selic'],
    priority: 10,
    highlight: false,
    metadata: {
      risk: 'Muito Baixo',
      liquidity: 'D+1',
      min_investment: 130
    }
  },
  {
    id: 'td2',
    category: 'tesouro-direto',
    title: 'Tesouro IPCA+ 2045',
    description: 'Garanta seu poder de compra no longo prazo com juros reais.',
    tags: ['Aposentadoria', 'Proteção Inflação'],
    priority: 8,
    highlight: true,
    metadata: {
      risk: 'Médio (Marcação)',
      rate: 'IPCA + 5.8%',
      maturity: '2045'
    }
  },

  // Previdência
  {
    id: 'prev1',
    category: 'previdencia',
    title: 'Safra Prev Conservador PGBL',
    description: 'Plano ideal para quem faz declaração completa do IR, focado em preservação de capital.',
    tags: ['Benefício Fiscal', 'PGBL', 'Longo Prazo'],
    priority: 8,
    highlight: false,
    metadata: {
      risk: 'Baixo',
      tax_regime: 'Regressivo/Progressivo',
      admin_fee: '0.8%'
    }
  }
];