
import { differenceInYears } from 'date-fns';
import { Target, Trophy, Heart, Briefcase, GraduationCap, Shield, AlertTriangle, TrendingUp, Home, Car, Plane, Wallet, PiggyBank, Leaf } from 'lucide-react';

export const PRIORITY_LEVELS = {
  CRITICA: { id: 'critical', label: 'Crítica', color: 'red', weight: 4 },
  URGENTE: { id: 'urgent', label: 'Urgente', color: 'orange', weight: 3 },
  RECOMENDADA: { id: 'recommended', label: 'Recomendada', color: 'blue', weight: 2 },
  OPORTUNIDADE: { id: 'opportunity', label: 'Oportunidade', color: 'emerald', weight: 1 }
};

export const SUGGESTION_TYPES = {
  RESERVA_EMERGENCIA: 'reserva_emergencia',
  QUITACAO_DIVIDAS: 'quitacao_dividas',
  APOSENTADORIA: 'aposentadoria',
  EDUCACAO_FILHOS: 'educacao_filhos',
  PROTECAO_FAMILIAR: 'protecao_familiar',
  COMPRA_IMOVEL: 'compra_imovel',
  VIAGEM_SONHOS: 'viagem_sonhos',
  LIBERDADE_FINANCEIRA: 'liberdade_financeira',
  RENDA_PASSIVA: 'renda_passiva',
  TROCA_CARRO: 'troca_carro',
  CURSO_ESPECIALIZACAO: 'curso_especializacao',
  PLANO_SAUDE: 'plano_saude',
  INVESTIMENTO_INICIAL: 'investimento_inicial',
  DIVERSIFICACAO: 'diversificacao'
};

export class MetasSuggestionsEngine {
  constructor(userData = {}) {
    this.userData = userData;
    this.suggestions = [];
  }

  generateSuggestions() {
    this.suggestions = [];
    
    this.analyzeSaudeeFamilia();
    this.analyzeFinancasPessoais();
    this.analyzeSeuInvestimentos();
    this.analyzeEntendendoVoce();
    
    return this.filterByPriority(this.removeDuplicates(this.suggestions));
  }

  analyzeSaudeeFamilia() {
    const { saudeeFamilia, entendendoVoce } = this.userData;
    
    // Check for dependents without education fund
    if (saudeeFamilia?.dependentes > 0 || entendendoVoce?.familia?.filhos > 0) {
      this.suggestions.push({
        id: `edu_kids_${Date.now()}`,
        type: SUGGESTION_TYPES.EDUCACAO_FILHOS,
        priority: PRIORITY_LEVELS.RECOMENDADA,
        title: 'Fundo de Educação',
        description: 'Garanta o futuro educacional dos seus filhos iniciando uma poupança específica.',
        context: 'Você possui dependentes registrados.',
        suggestedValue: 100000,
        suggestedPrazo: 120, // 10 years
        actionText: 'Planejar Educação',
        icon: GraduationCap,
        tags: ['Família', 'Longo Prazo', 'Educação'],
        whyThis: 'O custo da educação cresce acima da inflação. Começar cedo faz toda a diferença.',
        relatedModule: 'Saúde & Família'
      });
    }

    // Check for life insurance/protection need
    if ((saudeeFamilia?.dependentes > 0) && !saudeeFamilia?.tem_seguro_vida) {
      this.suggestions.push({
        id: `prot_fam_${Date.now()}`,
        type: SUGGESTION_TYPES.PROTECAO_FAMILIAR,
        priority: PRIORITY_LEVELS.URGENTE,
        title: 'Proteção Familiar',
        description: 'Constituir uma reserva ou seguro para garantir a segurança financeira da sua família.',
        context: 'Dependentes identificados sem proteção explícita.',
        suggestedValue: 50000, // Example reserve amount
        suggestedPrazo: 24,
        actionText: 'Criar Proteção',
        icon: Shield,
        tags: ['Segurança', 'Família', 'Essencial'],
        whyThis: 'Imprevistos acontecem. Garantir a estabilidade da família é prioridade zero.',
        relatedModule: 'Saúde & Família'
      });
    }
  }

  analyzeFinancasPessoais() {
    const { financasPessoais } = this.userData;
    
    // Emergency Fund
    if (!financasPessoais?.tem_reserva_emergencia) {
      const custoMensal = Number(financasPessoais?.custo_vida_mensal || 3000);
      const idealReserve = custoMensal * 6;
      
      this.suggestions.push({
        id: `res_emer_${Date.now()}`,
        type: SUGGESTION_TYPES.RESERVA_EMERGENCIA,
        priority: PRIORITY_LEVELS.CRITICA,
        title: 'Reserva de Emergência',
        description: `Construa uma reserva de ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(idealReserve)} para segurança.`,
        context: 'Não identificamos uma reserva de emergência completa.',
        suggestedValue: idealReserve,
        suggestedPrazo: 12,
        actionText: 'Iniciar Reserva',
        icon: AlertTriangle,
        tags: ['Segurança', 'Curto Prazo', 'Essencial'],
        whyThis: 'A Reserva de Emergência é a base de qualquer planejamento financeiro sólido.',
        relatedModule: 'Finanças Pessoais'
      });
    }

    // Debt Payoff
    if (financasPessoais?.dividas_totais > 0) {
       this.suggestions.push({
        id: `dividas_${Date.now()}`,
        type: SUGGESTION_TYPES.QUITACAO_DIVIDAS,
        priority: PRIORITY_LEVELS.CRITICA,
        title: 'Quitação de Dívidas',
        description: 'Elimine suas dívidas para parar de pagar juros e começar a construir patrimônio.',
        context: 'Dívidas ativas detectadas.',
        suggestedValue: Number(financasPessoais.dividas_totais),
        suggestedPrazo: 12,
        actionText: 'Planejar Quitação',
        icon: Wallet,
        tags: ['Dívidas', 'Liberdade', 'Prioridade'],
        whyThis: 'Juros de dívidas corroem seu patrimônio. Quitá-las é o melhor "investimento" inicial.',
        relatedModule: 'Finanças Pessoais'
      });
    }
  }

  analyzeSeuInvestimentos() {
    const { seuInvestimentos } = this.userData;

    // First Investment
    if (!seuInvestimentos?.tem_investimentos && !seuInvestimentos?.perfil_investidor) {
       this.suggestions.push({
        id: `inv_inic_${Date.now()}`,
        type: SUGGESTION_TYPES.INVESTIMENTO_INICIAL,
        priority: PRIORITY_LEVELS.OPORTUNIDADE,
        title: 'Primeiro Investimento',
        description: 'Dê o primeiro passo no mundo dos investimentos com segurança.',
        context: 'Carteira de investimentos ainda não iniciada.',
        suggestedValue: 1000,
        suggestedPrazo: 6,
        actionText: 'Começar a Investir',
        icon: PiggyBank,
        tags: ['Iniciante', 'Patrimônio', 'Futuro'],
        whyThis: 'O tempo é o maior aliado dos investimentos. Comece hoje, mesmo com pouco.',
        relatedModule: 'Seus Investimentos'
      });
    }

    // Passive Income
    if (seuInvestimentos?.perfil_investidor && !seuInvestimentos?.tem_renda_passiva) {
       this.suggestions.push({
        id: `renda_pass_${Date.now()}`,
        type: SUGGESTION_TYPES.RENDA_PASSIVA,
        priority: PRIORITY_LEVELS.RECOMENDADA,
        title: 'Gerar Renda Passiva',
        description: 'Monte uma carteira focada em dividendos e rendimentos recorrentes.',
        context: 'Perfil investidor identificado, hora de focar em renda.',
        suggestedValue: 50000,
        suggestedPrazo: 36,
        actionText: 'Criar Meta de Renda',
        icon: Leaf,
        tags: ['Dividendos', 'Longo Prazo', 'Liberdade'],
        whyThis: 'Renda passiva é a chave para a liberdade financeira no longo prazo.',
        relatedModule: 'Seus Investimentos'
      });
    }
  }

  analyzeEntendendoVoce() {
    const { entendendoVoce } = this.userData;

    // Retirement / Long Term
    const idade = entendendoVoce?.data_nascimento ? differenceInYears(new Date(), new Date(entendendoVoce.data_nascimento)) : 30;
    const anosParaAposentar = 65 - idade;
    
    if (anosParaAposentar > 0) {
      this.suggestions.push({
        id: `aposenta_${Date.now()}`,
        type: SUGGESTION_TYPES.APOSENTADORIA,
        priority: idade > 40 ? PRIORITY_LEVELS.URGENTE : PRIORITY_LEVELS.RECOMENDADA,
        title: 'Independência Financeira',
        description: `Prepare-se para manter seu padrão de vida no futuro.`,
        context: `Com ${idade} anos, agora é o momento ideal para planejar os próximos ${anosParaAposentar} anos.`,
        suggestedValue: 1000000, // Generic placeholder, usually calculated
        suggestedPrazo: anosParaAposentar * 12,
        actionText: 'Planejar Futuro',
        icon: Trophy,
        tags: ['Aposentadoria', 'Longo Prazo', 'Vitalício'],
        whyThis: 'Garantir uma velhice tranquila depende do que você constrói hoje.',
        relatedModule: 'Entendendo Você'
      });
    }

    // Home Purchase
    if (entendendoVoce?.objetivo_principal?.toLowerCase().includes('casa') || !entendendoVoce?.tem_imovel_proprio) {
       this.suggestions.push({
        id: `imovel_${Date.now()}`,
        type: SUGGESTION_TYPES.COMPRA_IMOVEL,
        priority: PRIORITY_LEVELS.OPORTUNIDADE,
        title: 'Casa Própria',
        description: 'Planeje a compra do seu imóvel próprio ou de investimento.',
        context: 'Objetivo de imóvel identificado ou oportunidade de patrimônio.',
        suggestedValue: 300000,
        suggestedPrazo: 60,
        actionText: 'Sonhar com a Casa',
        icon: Home,
        tags: ['Imóvel', 'Patrimônio', 'Sonho'],
        whyThis: 'Imóveis são pilares clássicos de construção de patrimônio e estabilidade.',
        relatedModule: 'Entendendo Você'
      });
    }

     // Travel
    if (entendendoVoce?.objetivo_principal?.toLowerCase().includes('viagem') || entendendoVoce?.gosta_lazer) {
       this.suggestions.push({
        id: `viagem_${Date.now()}`,
        type: SUGGESTION_TYPES.VIAGEM_SONHOS,
        priority: PRIORITY_LEVELS.OPORTUNIDADE,
        title: 'Viagem dos Sonhos',
        description: 'O mundo é grande! Planeje sua próxima grande aventura.',
        context: 'Lazer e experiências parecem importantes para você.',
        suggestedValue: 15000,
        suggestedPrazo: 12,
        actionText: 'Planejar Viagem',
        icon: Plane,
        tags: ['Lazer', 'Experiência', 'Curto Prazo'],
        whyThis: 'Experiências enriquecem a vida. Planejar permite viajar sem dívidas.',
        relatedModule: 'Entendendo Você'
      });
    }
  }

  removeDuplicates(suggestions) {
    const seen = new Set();
    return suggestions.filter(s => {
      const duplicate = seen.has(s.type);
      seen.add(s.type);
      return !duplicate;
    });
  }

  filterByPriority(suggestions) {
    return suggestions.sort((a, b) => b.priority.weight - a.priority.weight);
  }
}
