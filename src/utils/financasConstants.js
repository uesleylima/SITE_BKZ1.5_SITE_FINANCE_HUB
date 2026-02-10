import { Wallet, TrendingUp, DollarSign, Calendar, CreditCard, ShoppingBag, Banknote, AlertTriangle } from 'lucide-react';

export const CATEGORIAS_RECEITAS = {
  fixas: {
    id: 'fixas',
    nome: 'Receitas Fixas',
    cor: 'emerald-600',
    corBg: 'emerald-50',
    icon: Wallet,
    subcategorias: {
      salarioCLT: { label: 'Salário (CLT)', icon: Banknote },
      autonomo: { label: 'Autônomo/PJ', icon: Banknote },
      prestacao: { label: 'Prestação de Serviços', icon: Banknote },
      lucro: { label: 'Distribuição de Lucro', icon: TrendingUp },
      bonus: { label: 'Bônus/Comissões', icon: DollarSign },
      dividendos: { label: 'Dividendos', icon: TrendingUp },
      aluguel: { label: 'Aluguéis', icon: Wallet }
    }
  },
  variaveis: {
    id: 'variaveis',
    nome: 'Receitas Variáveis',
    cor: 'blue-600',
    corBg: 'blue-50',
    icon: TrendingUp,
    subcategorias: {
      vendaAutomovel: { label: 'Venda de Automóvel', icon: DollarSign },
      vendaImovel: { label: 'Venda de Imóvel', icon: DollarSign },
      vendaBens: { label: 'Venda de Bens', icon: DollarSign },
      vendaProdutos: { label: 'Venda de Produtos', icon: ShoppingBag },
      freelancerOcasional: { label: 'Freelancer Ocasional', icon: Wallet },
      premios: { label: 'Prêmios/Sorteios', icon: TrendingUp },
      outrasVendas: { label: 'Outras Vendas', icon: DollarSign }
    }
  },
  extraordinarias: {
    id: 'extraordinarias',
    nome: 'Receitas Extraordinárias',
    cor: 'purple-600',
    corBg: 'purple-50',
    icon: DollarSign,
    subcategorias: {
      heranca: { label: 'Herança', icon: Banknote },
      precatorio: { label: 'Precatório', icon: File },
      indenizacao: { label: 'Indenização', icon: AlertTriangle },
      restituicao: { label: 'Restituição IR/Outros', icon: DollarSign },
      acordo: { label: 'Acordos Judiciais', icon: Banknote }
    }
  },
  futuras: {
    id: 'futuras',
    nome: 'Receitas Futuras',
    cor: 'amber-600',
    corBg: 'amber-50',
    icon: Calendar,
    subcategorias: {
      recebiveis: { label: 'Recebíveis Futuros', icon: Calendar },
      precatoriofuturo: { label: 'Precatório (A Receber)', icon: File },
      acoesJudiciais: { label: 'Ações Judiciais', icon: AlertTriangle },
      outrasFuturas: { label: 'Outros Recebíveis', icon: Calendar }
    }
  }
};

export const CATEGORIAS_GASTOS = {
  fixos: {
    id: 'fixos',
    nome: 'Gastos Fixos',
    cor: 'rose-600',
    corBg: 'rose-50',
    icon: CreditCard,
    subcategorias: {
      aluguel: { label: 'Aluguel/Financ. Imóvel', icon: Wallet },
      condominio: { label: 'Condomínio', icon: Wallet },
      agua: { label: 'Água/Esgoto', icon: Wallet },
      luz: { label: 'Energia Elétrica', icon: Wallet },
      internet: { label: 'Internet/TV', icon: Wallet },
      telefone: { label: 'Telefone Celular', icon: Wallet },
      seguro: { label: 'Seguros (Vida/Carro)', icon: AlertTriangle },
      outrosFixos: { label: 'Outros Fixos', icon: CreditCard }
    }
  },
  variaveis: {
    id: 'variaveis',
    nome: 'Gastos Variáveis',
    cor: 'orange-600',
    corBg: 'orange-50',
    icon: ShoppingBag,
    subcategorias: {
      alimentacao: { label: 'Alimentação/Mercado', icon: ShoppingBag },
      transporte: { label: 'Transporte/Combustível', icon: Wallet },
      saude: { label: 'Saúde/Farmácia', icon: AlertTriangle },
      educacao: { label: 'Educação/Cursos', icon: Wallet },
      lazer: { label: 'Lazer/Entretenimento', icon: TrendingUp },
      compras: { label: 'Compras/Vestuário', icon: ShoppingBag },
      outrosVariaveis: { label: 'Outros Variáveis', icon: CreditCard }
    }
  },
  financeiros: {
    id: 'financeiros',
    nome: 'Gastos Financeiros',
    cor: 'slate-600',
    corBg: 'slate-50',
    icon: Banknote,
    subcategorias: {
      emprestimo: { label: 'Empréstimos', icon: Banknote },
      financiamento: { label: 'Financiamentos (Veículo)', icon: Wallet },
      cartaoCredito: { label: 'Cartão de Crédito', icon: CreditCard },
      juros: { label: 'Juros/Multas', icon: AlertTriangle },
      outrosFinanceiros: { label: 'Outros Financeiros', icon: Banknote }
    }
  },
  urgencia: {
    id: 'urgencia',
    nome: 'Urgências',
    cor: 'red-600',
    corBg: 'red-50',
    icon: AlertTriangle,
    subcategorias: {
      manutencao: { label: 'Manutenção Casa/Carro', icon: Wallet },
      reparos: { label: 'Reparos Inesperados', icon: AlertTriangle },
      emergencia: { label: 'Emergências Médicas', icon: AlertTriangle },
      outrasUrgencias: { label: 'Outras Urgências', icon: AlertTriangle }
    }
  }
};

// Initial empty structures for state initialization
export const ESTRUTURA_VAZIA_RECEITAS = {
  fixas: {},
  variaveis: {},
  extraordinarias: {},
  futuras: {},
  fixas_customizadas: [],
  variaveis_customizadas: [],
  extraordinarias_customizadas: [],
  futuras_customizadas: []
};

export const ESTRUTURA_VAZIA_GASTOS = {
  fixos: {},
  variaveis: {},
  financeiros: {},
  urgencia: {},
  fixos_customizados: [],
  variaveis_customizados: [],
  financeiros_customizados: [],
  urgencia_customizados: []
};