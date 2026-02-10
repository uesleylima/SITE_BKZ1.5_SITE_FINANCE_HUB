
export const IR_MODULE_CATEGORIES = {
  IDENTIFICACAO: 'Identificação',
  RENDIMENTOS: 'Rendimentos',
  PAGAMENTOS: 'Pagamentos e Doações',
  BENS_DIVIDAS: 'Bens e Dívidas',
  OUTROS: 'Outros'
};

export const IR_MODULES = [
  // Categoria: Identificação
  {
    id: 'm01',
    key: 'declarante',
    title: 'Identificação do Declarante',
    description: 'Dados pessoais, endereço, ocupação e título de eleitor.',
    entities: ['users', 'ir_profiles', 'dados_pessoais'],
    essentialFields: ['nome_completo', 'cpf', 'data_nascimento', 'endereco', 'titulo_eleitor'],
    weight: 10,
    category: IR_MODULE_CATEGORIES.IDENTIFICACAO
  },
  {
    id: 'm02',
    key: 'dependente',
    title: 'Dependentes',
    description: 'Informações de cônjuge, filhos e outros dependentes legais.',
    entities: ['ir_dependents', 'household_members'],
    essentialFields: ['nome', 'cpf', 'data_nascimento', 'relacao'],
    weight: 5,
    category: IR_MODULE_CATEGORIES.IDENTIFICACAO
  },
  {
    id: 'm03',
    key: 'alimentando',
    title: 'Alimentandos',
    description: 'Beneficiários de pensão alimentícia judicial ou por escritura pública.',
    entities: ['ir_dependents'], // Often stored similarly or separately
    essentialFields: ['nome', 'cpf', 'data_nascimento'],
    weight: 3,
    category: IR_MODULE_CATEGORIES.IDENTIFICACAO
  },

  // Categoria: Rendimentos
  {
    id: 'm04',
    key: 'rend_tributavel_pj',
    title: 'Rendimentos Tributáveis (PJ)',
    description: 'Salários, pro-labore e outros recebidos de Pessoas Jurídicas.',
    entities: ['ir_incomes'],
    essentialFields: ['nome_fonte', 'cnpj_fonte', 'rendimento_bruto', 'imposto_retido', 'inss'],
    weight: 10,
    category: IR_MODULE_CATEGORIES.RENDIMENTOS
  },
  {
    id: 'm05',
    key: 'rend_tributavel_pf',
    title: 'Rendimentos Tributáveis (PF/Exterior)',
    description: 'Aluguéis, trabalho não assalariado e rendimentos do exterior (Carne-Leão).',
    entities: ['ir_incomes'],
    essentialFields: ['cpf_pagador', 'valor_recebido', 'imposto_pago'],
    weight: 8,
    category: IR_MODULE_CATEGORIES.RENDIMENTOS
  },
  {
    id: 'm06',
    key: 'rend_isento',
    title: 'Rendimentos Isentos',
    description: 'Poupança, LCI/LCA, dividendos, doações e heranças.',
    entities: ['ir_incomes', 'investimentos_renda_fixa'],
    essentialFields: ['tipo_rendimento', 'valor', 'cnpj_fonte'],
    weight: 6,
    category: IR_MODULE_CATEGORIES.RENDIMENTOS
  },
  {
    id: 'm07',
    key: 'rend_exclusivo',
    title: 'Rendimentos de Tributação Exclusiva',
    description: '13º Salário, PLR e rendimentos de aplicações financeiras (CDB, Fundos).',
    entities: ['ir_incomes', 'investimentos_fundos'],
    essentialFields: ['tipo_rendimento', 'valor', 'cnpj_fonte'],
    weight: 6,
    category: IR_MODULE_CATEGORIES.RENDIMENTOS
  },
  {
    id: 'm08',
    key: 'rend_exterior',
    title: 'Renda no Exterior',
    description: 'Detalhes sobre rendimentos auferidos fora do Brasil.',
    entities: ['ir_incomes', 'investimentos_exterior'],
    essentialFields: ['pais_origem', 'valor_me', 'valor_brl', 'imposto_pago_exterior'],
    weight: 4,
    category: IR_MODULE_CATEGORIES.RENDIMENTOS
  },
  {
    id: 'm09',
    key: 'ganho_capital',
    title: 'Ganhos de Capital',
    description: 'Lucro na venda de bens e direitos (imóveis, participações).',
    entities: ['ir_incomes', 'bens_imoveis'],
    essentialFields: ['data_aquisicao', 'data_alienacao', 'custo_aquisicao', 'valor_alienacao'],
    weight: 5,
    category: IR_MODULE_CATEGORIES.RENDIMENTOS
  },
  {
    id: 'm10',
    key: 'renda_variavel',
    title: 'Renda Variável',
    description: 'Operações em bolsa de valores (Ações, FIIs, Futuros).',
    entities: ['ir_incomes', 'investimentos_renda_variavel'],
    essentialFields: ['resultado_liquido_mes', 'imposto_retido_mes', 'imposto_pago'],
    weight: 8,
    category: IR_MODULE_CATEGORIES.RENDIMENTOS
  },
  {
    id: 'm11',
    key: 'atividade_rural',
    title: 'Atividade Rural',
    description: 'Receitas, despesas e prejuízos da atividade rural.',
    entities: ['ir_incomes'],
    essentialFields: ['receita_bruta', 'despesas_custeio', 'investimentos'],
    weight: 2,
    category: IR_MODULE_CATEGORIES.RENDIMENTOS
  },

  // Categoria: Pagamentos
  {
    id: 'm12',
    key: 'pagamento_deducao',
    title: 'Pagamentos Efetuados',
    description: 'Despesas com saúde, educação, previdência e pensão.',
    entities: ['ir_deductions'],
    essentialFields: ['codigo_despesa', 'cpf_cnpj_beneficiario', 'valor_pago'],
    weight: 10,
    category: IR_MODULE_CATEGORIES.PAGAMENTOS
  },
  {
    id: 'm13',
    key: 'doacao',
    title: 'Doações Efetuadas',
    description: 'Doações a entidades beneficentes, fundos da criança/idoso ou partidos.',
    entities: ['ir_deductions'],
    essentialFields: ['codigo_doacao', 'cpf_cnpj_donatario', 'valor'],
    weight: 3,
    category: IR_MODULE_CATEGORIES.PAGAMENTOS
  },

  // Categoria: Bens e Dívidas
  {
    id: 'm14',
    key: 'bem_direito',
    title: 'Bens e Direitos',
    description: 'Imóveis, veículos, contas bancárias e aplicações financeiras.',
    entities: ['ir_assets', 'bens_imoveis', 'investimentos_*'],
    essentialFields: ['codigo_bem', 'discriminacao', 'situacao_ano_anterior', 'situacao_ano_atual'],
    weight: 10,
    category: IR_MODULE_CATEGORIES.BENS_DIVIDAS
  },
  {
    id: 'm15',
    key: 'divida_onus',
    title: 'Dívidas e Ônus',
    description: 'Empréstimos, financiamentos e saldos devedores.',
    entities: ['ir_liabilities'],
    essentialFields: ['codigo_divida', 'discriminacao', 'situacao_ano_anterior', 'situacao_ano_atual'],
    weight: 5,
    category: IR_MODULE_CATEGORIES.BENS_DIVIDAS
  },

  // Categoria: Outros
  {
    id: 'm16',
    key: 'restituicao',
    title: 'Restituição / Imposto',
    description: 'Cálculo do imposto devido e dados bancários para restituição.',
    entities: ['ir_profiles'],
    essentialFields: ['banco', 'agencia', 'conta', 'pix'],
    weight: 5,
    category: IR_MODULE_CATEGORIES.OUTROS
  }
];

// Helper Functions
export const getModuleByKey = (key) => IR_MODULES.find(m => m.key === key);

export const getModulesByCategory = (category) => IR_MODULES.filter(m => m.category === category);

export const getCategories = () => Object.values(IR_MODULE_CATEGORIES);
