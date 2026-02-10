import React, { useState } from 'react';
import {
  Compass,
  Lightbulb,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Briefcase,
  Shield,
  Scale,
  Activity,
  Percent,
  Coins,
  Gauge,
  DollarSign,
  Bot,
  MessageCircle,
  Share2,
  ArrowRight,
  Check,
  AlertCircle,
  Zap,
  PieChart,
  ChevronRight,
  X,
  Send,
  Copy,
  Heart,
  Users,
  Instagram,
  Music,
  Linkedin,
  FileText
} from 'lucide-react';
import { useFabi } from '@/contexts/FabiContext';
import BussolaCompass from './BussolaCompass';
import BussolaSidebar from './BussolaSidebar';
import CopilotChatCard from './CopilotChatCard';
import FabiHeaderMinimal from './FabiHeaderMinimal';
import InteractiveCompass from './InteractiveCompass';
import SocialMediaPostModal from './SocialMediaPostModal';

export default function BussolaGrid() {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const { toggleChat } = useFabi();

  // Mock data - será substituído na Fase 3
  const products = [
    {
      id: 'renda-fixa',
      direction: 'N',
      name: 'Renda Fixa',
      subtitle: 'Títulos públicos e privados',
      strength: 85,
      trend: 'up',
      whyHot: 'Juros altos (SELIC 15%) tornam Renda Fixa muito atrativa. Melhor oportunidade do momento.',
      checklist: [
        'Tesouro Direto com rentabilidade acima de 13% a.a.',
        'CDB de bancos grandes com taxas competitivas',
        'Debêntures com prêmio de risco adequado'
      ],
      suggestions: {
        conservador: 'Aumentar alocação para 80% em Renda Fixa',
        moderado: 'Manter 40-50% em Renda Fixa',
        arrojado: 'Manter 20-30% em Renda Fixa'
      },
      source: 'BCB',
      updatedAt: '2024-01-15 14:30'
    },
    {
      id: 'fundos',
      direction: 'NE',
      name: 'Fundos',
      subtitle: 'Gestão profissional e diversificação',
      strength: 65,
      trend: 'stable',
      whyHot: 'Fundos multimercado ganham força com diversificação. Momento de transição.',
      checklist: [
        'Fundos multimercado com exposição equilibrada',
        'Fundos de ações com foco em dividendos',
        'Fundos de renda fixa com gestão ativa'
      ],
      suggestions: {
        conservador: 'Fundos de renda fixa (20-30%)',
        moderado: 'Fundos multimercado (30-40%)',
        arrojado: 'Fundos de ações (30-40%)'
      },
      source: 'BCB',
      updatedAt: '2024-01-15 14:30'
    },
    {
      id: 'imobiliario',
      direction: 'E',
      name: 'Imobiliário',
      subtitle: 'Fundos imobiliários e propriedades',
      strength: 50,
      trend: 'stable',
      whyHot: 'Mercado imobiliário em consolidação. Bom para diversificação.',
      checklist: [
        'FIIs com histórico de dividendos consistentes',
        'Imóveis em regiões de crescimento',
        'Fundos imobiliários com gestão profissional'
      ],
      suggestions: {
        conservador: 'FIIs de renda (5-10%)',
        moderado: 'FIIs diversificados (10-15%)',
        arrojado: 'FIIs de crescimento (15-20%)'
      },
      source: 'BCB',
      updatedAt: '2024-01-15 14:30'
    },
    {
      id: 'exterior',
      direction: 'SE',
      name: 'Exterior',
      subtitle: 'Investimentos internacionais',
      strength: 40,
      trend: 'down',
      whyHot: 'Câmbio alto (R$ 5.72) torna exterior mais caro. Cuidado com exposição.',
      checklist: [
        'ETFs internacionais com baixo custo',
        'Ações de empresas multinacionais',
        'Fundos de investimento no exterior'
      ],
      suggestions: {
        conservador: 'Evitar ou manter mínimo (0-5%)',
        moderado: 'Exposição moderada (5-10%)',
        arrojado: 'Exposição maior (15-20%)'
      },
      source: 'BCB',
      updatedAt: '2024-01-15 14:30'
    },
    {
      id: 'renda-variavel',
      direction: 'S',
      name: 'Renda Variável',
      subtitle: 'Ações e bolsa de valores',
      strength: 45,
      trend: 'stable',
      whyHot: 'Bolsa aguarda próximas decisões do BC. Volatilidade média oferece oportunidades.',
      checklist: [
        'Ações de empresas com bons fundamentos',
        'ETFs de índices (Ibovespa, Small Caps)',
        'Ações com histórico de dividendos'
      ],
      suggestions: {
        conservador: 'Manter mínimo (5-10%)',
        moderado: 'Exposição moderada (20-30%)',
        arrojado: 'Exposição maior (40-50%)'
      },
      source: 'BCB',
      updatedAt: '2024-01-15 14:30'
    },
    {
      id: 'alternativos',
      direction: 'SO',
      name: 'Alternativos',
      subtitle: 'Criptomoedas, ouro e commodities',
      strength: 55,
      trend: 'up',
      whyHot: 'Ouro como proteção ganha força. Criptomoedas em recuperação.',
      checklist: [
        'Ouro físico ou ETFs de ouro',
        'Criptomoedas com maior capitalização',
        'Commodities com tendência positiva'
      ],
      suggestions: {
        conservador: 'Ouro como proteção (5-10%)',
        moderado: 'Ouro + criptomoedas (10-15%)',
        arrojado: 'Criptomoedas + commodities (15-25%)'
      },
      source: 'BCB',
      updatedAt: '2024-01-15 14:30'
    },
    {
      id: 'empreender',
      direction: 'O',
      name: 'Empreender',
      subtitle: 'Startups e negócios próprios',
      strength: 35,
      trend: 'down',
      whyHot: 'Mercado de startups em consolidação. Alto risco, alto retorno potencial.',
      checklist: [
        'Investimento em startups com bom modelo',
        'Negócio próprio com planejamento sólido',
        'Crowdfunding de projetos validados'
      ],
      suggestions: {
        conservador: 'Evitar (0%)',
        moderado: 'Pequena alocação (5-10%)',
        arrojado: 'Alocação maior (15-25%)'
      },
      source: 'BCB',
      updatedAt: '2024-01-15 14:30'
    },
    {
      id: 'reserva',
      direction: 'NO',
      name: 'Reserva',
      subtitle: 'Caixa e liquidez',
      strength: 90,
      trend: 'up',
      whyHot: 'Reserva em caixa é fundamental. Mantenha 3-6 meses de despesas.',
      checklist: [
        'Conta corrente com liquidez imediata',
        'Poupança ou Tesouro Selic para emergências',
        'Fundo de emergência separado'
      ],
      suggestions: {
        conservador: 'Manter 6 meses de despesas',
        moderado: 'Manter 4-5 meses de despesas',
        arrojado: 'Manter 3 meses de despesas'
      },
      source: 'BCB',
      updatedAt: '2024-01-15 14:30'
    }
  ];

  const socialMediaTopics = {
    linkedin: [
      {
        id: 'linkedin-1',
        topic: 'Diversificação de Portfólio',
        description: 'Como diversificar em tempos de incerteza',
        mentions: 12300,
        engagement: 12300,
        sentiment: 'positive',
        sentimentScore: 85,
        impact: 'Médio',
        impactScore: 6,
        relatedAssets: ['Fundos', 'Renda Fixa'],
        topComment: 'Diversificação é a chave para proteger patrimônio',
        commentLikes: 2300,
        trend: 'up'
      },
      {
        id: 'linkedin-2',
        topic: 'Educação Financeira',
        description: 'Entenda os indicadores econômicos',
        mentions: 8500,
        engagement: 8500,
        sentiment: 'positive',
        sentimentScore: 80,
        impact: 'Médio',
        impactScore: 6,
        relatedAssets: ['Renda Fixa', 'Renda Variável'],
        topComment: 'Conhecimento é poder. Entender economia é essencial',
        commentLikes: 1800,
        trend: 'up'
      },
      {
        id: 'linkedin-3',
        topic: 'Investimento em Fundos',
        description: 'Fundos multimercado ganham força',
        mentions: 9800,
        engagement: 9800,
        sentiment: 'positive',
        sentimentScore: 75,
        impact: 'Médio',
        impactScore: 6,
        relatedAssets: ['Fundos'],
        topComment: 'Fundos multimercado oferecem exposição diversificada',
        commentLikes: 1650,
        trend: 'up'
      }
    ],
    twitter: [
      {
        id: 'twitter-1',
        topic: 'Renda Fixa em Alta',
        description: 'Juros altos tornam Renda Fixa muito atrativa',
        mentions: 45200,
        engagement: 12300,
        sentiment: 'positive',
        sentimentScore: 88,
        impact: 'Muito Alto',
        impactScore: 9,
        relatedAssets: ['Renda Fixa', 'Reserva'],
        topComment: 'CDI em 14.9% é oportunidade que não pode ser desperdiçada',
        commentLikes: 2300,
        trend: 'up'
      },
      {
        id: 'twitter-2',
        topic: 'Inflação Controlada',
        description: 'Inflação surpreende para baixo',
        mentions: 32100,
        engagement: 8900,
        sentiment: 'positive',
        sentimentScore: 82,
        impact: 'Alto',
        impactScore: 8,
        relatedAssets: ['Renda Variável', 'Fundos'],
        topComment: 'Inflação caindo é sinal positivo para mercado de ações',
        commentLikes: 1900,
        trend: 'down'
      },
      {
        id: 'twitter-3',
        topic: 'Câmbio Alto Preocupa',
        description: 'Dólar em 5.72 afeta investimentos',
        mentions: 28500,
        engagement: 7200,
        sentiment: 'negative',
        sentimentScore: 35,
        impact: 'Alto',
        impactScore: 8,
        relatedAssets: ['Exterior', 'Renda Variável'],
        topComment: 'Câmbio alto prejudica empresas exportadoras',
        commentLikes: 1500,
        trend: 'up'
      }
    ],
    instagram: [
      {
        id: 'instagram-1',
        topic: 'Renda Fixa em Alta',
        description: 'Juros altos tornam Renda Fixa atrativa',
        mentions: 23400,
        engagement: 8900,
        sentiment: 'positive',
        sentimentScore: 87,
        impact: 'Alto',
        impactScore: 8,
        relatedAssets: ['Renda Fixa'],
        topComment: 'Que oportunidade! Vou começar a investir em RF',
        commentLikes: 3200,
        trend: 'up'
      },
      {
        id: 'instagram-2',
        topic: 'Educação Financeira',
        description: 'Dicas de investimento para iniciantes',
        mentions: 18700,
        engagement: 7200,
        sentiment: 'positive',
        sentimentScore: 85,
        impact: 'Médio',
        impactScore: 6,
        relatedAssets: ['Educação'],
        topComment: 'Finalmente entendi como investir!',
        commentLikes: 2800,
        trend: 'up'
      },
      {
        id: 'instagram-3',
        topic: 'Diversificação',
        description: 'Como diversificar seu portfólio',
        mentions: 15600,
        engagement: 6100,
        sentiment: 'positive',
        sentimentScore: 83,
        impact: 'Médio',
        impactScore: 6,
        relatedAssets: ['Fundos', 'Renda Fixa'],
        topComment: 'Adorei as dicas! Muito útil mesmo',
        commentLikes: 2400,
        trend: 'up'
      }
    ],
    tiktok: [
      {
        id: 'tiktok-1',
        topic: 'Renda Fixa em Alta',
        description: 'Por que Renda Fixa está em alta?',
        mentions: 156000,
        engagement: 45600,
        sentiment: 'positive',
        sentimentScore: 90,
        impact: 'Muito Alto',
        impactScore: 9,
        relatedAssets: ['Renda Fixa'],
        topComment: 'Finalmente um vídeo que explica isso direito!',
        commentLikes: 8900,
        trend: 'up'
      },
      {
        id: 'tiktok-2',
        topic: 'Dicas de Investimento',
        description: 'Investimento para iniciantes em 60 segundos',
        mentions: 128000,
        engagement: 38200,
        sentiment: 'positive',
        sentimentScore: 88,
        impact: 'Alto',
        impactScore: 8,
        relatedAssets: ['Educação'],
        topComment: 'Que legal! Vou começar a investir agora',
        commentLikes: 7600,
        trend: 'up'
      },
      {
        id: 'tiktok-3',
        topic: 'Economia Explicada',
        description: 'Entenda economia de forma divertida',
        mentions: 98000,
        engagement: 29400,
        sentiment: 'positive',
        sentimentScore: 91,
        impact: 'Alto',
        impactScore: 8,
        relatedAssets: ['Educação'],
        topComment: 'Adorei! Economia nunca foi tão fácil de entender',
        commentLikes: 6200,
        trend: 'up'
      }
    ]
  };

  const handleProductClick = (product) => {
    setSelectedProduct(product);
    setSidebarOpen(true);
  };

  const getStrengthColor = (strength) => {
    if (strength >= 75) return 'bg-green-50 border-green-200 text-green-900';
    if (strength >= 50) return 'bg-yellow-50 border-yellow-200 text-yellow-900';
    if (strength >= 25) return 'bg-orange-50 border-orange-200 text-orange-900';
    return 'bg-red-50 border-red-200 text-red-900';
  };

  const getTrendIcon = (trend) => {
    if (trend === 'up') return <TrendingUp className="w-4 h-4 text-green-600" />;
    if (trend === 'down') return <TrendingDown className="w-4 h-4 text-red-600" />;
    return <ArrowRight className="w-4 h-4 text-gray-600" />;
  };

  // Helper function to get sentiment color
  const getSentimentColor = (sentiment) => {
    if (sentiment === 'positive') return 'bg-green-50 border-green-200 text-green-900';
    if (sentiment === 'neutral') return 'bg-yellow-50 border-yellow-200 text-yellow-900';
    return 'bg-red-50 border-red-200 text-red-900';
  };

  // Helper function to get impact color
  const getImpactColor = (impact) => {
    if (impact === 'Muito Alto') return 'bg-red-100 text-red-900 border-red-300';
    if (impact === 'Alto') return 'bg-orange-100 text-orange-900 border-orange-300';
    if (impact === 'Médio') return 'bg-yellow-100 text-yellow-900 border-yellow-300';
    return 'bg-green-100 text-green-900 border-green-300';
  };

  const topProducts = [...products].sort((a, b) => b.strength - a.strength).slice(0, 3);

  const handleOpenPostModal = (topic) => {
    setSelectedTopic(topic || { name: 'Renda Fixa em Alta', trend: 'up' });
    setIsPostModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* FABI HEADER MINIMALISTA */}
      <FabiHeaderMinimal 
        onOpenChat={() => {
          toggleChat();
        }}
        onOpenPostModal={() => handleOpenPostModal()}
      />

      {/* BUSSOLA INTERATIVA + INDICADORES */}
      <InteractiveCompass products={products} selectedTimeframe="curto" />

      {/* SEÇÃO A: O que fazer agora + Onde colocar dinheiro */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card: O que fazer agora */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <Lightbulb className="w-5 h-5 text-blue-600" />
            <h2 className="text-xl font-bold text-gray-900">O que fazer agora</h2>
          </div>
          
          <div className="space-y-3">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-bold text-blue-900">Curto Prazo (0-12m)</p>
                  <p className="text-sm text-blue-800 mt-1">Reforçar Renda Fixa</p>
                </div>
                <Shield className="w-5 h-5 text-blue-600 flex-shrink-0" />
              </div>
              <button
                onClick={() => handleProductClick(products[0])}
                className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 mt-2"
              >
                Ver por que <ChevronRight className="w-3 h-3" />
              </button>
            </div>

            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-bold text-yellow-900">Médio Prazo (1-3a)</p>
                  <p className="text-sm text-yellow-800 mt-1">Começar a Diversificar</p>
                </div>
                <Scale className="w-5 h-5 text-yellow-600 flex-shrink-0" />
              </div>
              <button
                onClick={() => handleProductClick(products[1])}
                className="text-xs font-semibold text-yellow-600 hover:text-yellow-800 flex items-center gap-1 mt-2"
              >
                Ver por que <ChevronRight className="w-3 h-3" />
              </button>
            </div>

            <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-bold text-orange-900">Longo Prazo (3+ a)</p>
                  <p className="text-sm text-orange-800 mt-1">Construir Patrimônio</p>
                </div>
                <Activity className="w-5 h-5 text-orange-600 flex-shrink-0" />
              </div>
              <button
                onClick={() => handleProductClick(products[4])}
                className="text-xs font-semibold text-orange-600 hover:text-orange-800 flex items-center gap-1 mt-2"
              >
                Ver por que <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Card: Onde colocar mais dinheiro */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <PieChart className="w-5 h-5 text-blue-600" />
            <h2 className="text-xl font-bold text-gray-900">Onde colocar mais dinheiro agora</h2>
          </div>
          
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-xs font-semibold text-gray-600 mb-2">ALOCAÇÃO RECOMENDADA (Curto Prazo)</p>
              
              <div className="flex gap-2 mb-3">
                <div className="flex-1">
                  <div className="h-8 bg-blue-500 rounded-lg flex items-center justify-center text-white text-xs font-bold">80%</div>
                  <p className="text-xs text-gray-600 mt-1 text-center">Renda Fixa</p>
                </div>
                <div className="flex-1">
                  <div className="h-8 bg-green-500 rounded-lg flex items-center justify-center text-white text-xs font-bold">20%</div>
                  <p className="text-xs text-gray-600 mt-1 text-center">Fundos</p>
                </div>
                <div className="flex-1">
                  <div className="h-8 bg-gray-300 rounded-lg flex items-center justify-center text-gray-600 text-xs font-bold">0%</div>
                  <p className="text-xs text-gray-600 mt-1 text-center">RV</p>
                </div>
                <div className="flex-1">
                  <div className="h-8 bg-gray-300 rounded-lg flex items-center justify-center text-gray-600 text-xs font-bold">0%</div>
                  <p className="text-xs text-gray-600 mt-1 text-center">Alt</p>
                </div>
              </div>

              <button
                onClick={() => handleProductClick(products[0])}
                className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                Por que indicamos isso <ChevronRight className="w-3 h-3" />
              </button>
            </div>

            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-xs text-blue-900">
                <strong>Fonte:</strong> BCB | <strong>Atualizado em:</strong> 2024-01-15 14:30
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* SEÇÃO B: Top 3 */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <TrendingUp className="w-5 h-5 text-blue-600" />
          <h2 className="text-xl font-bold text-gray-900">O que está em alta agora</h2>
        </div>
        
        <div className="space-y-3">
          {topProducts.map((product, index) => {
            const medals = ['1', '2', '3'];
            return (
              <button
                key={product.id}
                onClick={() => handleProductClick(product)}
                className="w-full p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-200 hover:shadow-md transition text-left"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                      {medals[index]}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{product.name}</p>
                      <p className="text-xs text-gray-600 mt-1">{product.subtitle}</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold bg-blue-600 text-white px-3 py-1 rounded-full whitespace-nowrap ml-2">
                    {product.strength}/100
                  </span>
                </div>
                <div className="flex items-center gap-1 text-xs text-blue-600 font-semibold">
                  Abrir detalhes <ChevronRight className="w-3 h-3" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* SEÇÃO C: Notícias e Alertas */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <AlertCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-xl font-bold text-gray-900">Notícias que realmente importam</h2>
        </div>
        
        <div className="space-y-3">
          <div className="p-4 bg-gray-50 rounded-lg border-l-4 border-blue-600">
            <p className="font-medium text-gray-900 mb-1">Banco Central sinaliza manutenção de juros</p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-blue-600">Positivo para Renda Fixa</span>
              <span className="text-xs text-gray-500">Hoje</span>
            </div>
          </div>

          <div className="p-4 bg-gray-50 rounded-lg border-l-4 border-green-600">
            <p className="font-medium text-gray-900 mb-1">Inflação surpreende para baixo</p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-green-600">Positivo para Renda Variável</span>
              <span className="text-xs text-gray-500">Ontem</span>
            </div>
          </div>

          <div className="p-4 bg-gray-50 rounded-lg border-l-4 border-orange-600">
            <p className="font-medium text-gray-900 mb-1">Mercado externo melhora apetite por risco</p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-orange-600">Positivo para Exterior</span>
              <span className="text-xs text-gray-500">2 dias atrás</span>
            </div>
          </div>
        </div>
      </div>

      {/* SEÇÃO D: O que estão falando */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <MessageCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-xl font-bold text-gray-900">O que estão falando</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* LinkedIn Card */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-4 border-b-2 border-blue-200">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white">
                <Linkedin className="w-4 h-4" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">LinkedIn</h3>
              <span className="text-xs font-semibold text-gray-600 ml-auto">Pro</span>
            </div>

            <div className="space-y-3">
              {socialMediaTopics.linkedin.map((topic) => (
                <div
                  key={topic.id}
                  className={`p-4 rounded-lg border-2 transition hover:shadow-md cursor-pointer ${getSentimentColor(topic.sentiment)}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <p className="font-bold text-sm">{topic.topic}</p>
                      <p className="text-xs opacity-75 mt-1">{topic.description}</p>
                    </div>
                    <span className="text-lg ml-2">{getTrendIcon(topic.trend)}</span>
                  </div>

                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    {topic.relatedAssets.map((asset) => (
                      <span
                        key={asset}
                        className="text-xs font-semibold bg-white bg-opacity-60 px-2 py-1 rounded"
                      >
                        {asset}
                      </span>
                    ))}
                  </div>

                  <div className="space-y-2 mb-3 p-2 bg-white bg-opacity-50 rounded">
                    <p className="text-xs text-gray-700 italic">
                      "{topic.topComment}"
                    </p>
                    <div className="flex items-center gap-1">
                      <Heart className="w-3 h-3 text-red-600" />
                      <p className="text-xs text-gray-600">
                        {topic.commentLikes.toLocaleString()} likes
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-gray-600">Sentimento:</span>
                      <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${
                            topic.sentiment === 'positive' ? 'bg-green-600' :
                            topic.sentiment === 'neutral' ? 'bg-yellow-600' :
                            'bg-red-600'
                          }`}
                          style={{ width: `${topic.sentimentScore}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold">{topic.sentimentScore}%</span>
                    </div>
                    <div className={`text-xs font-bold px-2 py-1 rounded border ${getImpactColor(topic.impact)}`}>
                      {topic.impact}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-xs text-blue-900">
                <strong>Resumo:</strong> Comunidade profissional discute diversificação com sentimento positivo (82% médio).
              </p>
            </div>
          </div>

          {/* Twitter Card */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-4 border-b-2 border-blue-400">
              <div className="w-8 h-8 bg-blue-400 rounded-full flex items-center justify-center text-white">
                <X className="w-4 h-4" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Twitter</h3>
              <span className="text-xs font-semibold text-gray-600 ml-auto">Real</span>
            </div>

            <div className="space-y-3">
              {socialMediaTopics.twitter.map((topic) => (
                <div
                  key={topic.id}
                  className={`p-4 rounded-lg border-2 transition hover:shadow-md cursor-pointer ${getSentimentColor(topic.sentiment)}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <p className="font-bold text-sm">{topic.topic}</p>
                      <p className="text-xs opacity-75 mt-1">{topic.description}</p>
                    </div>
                    <span className="text-lg ml-2">{getTrendIcon(topic.trend)}</span>
                  </div>

                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    {topic.relatedAssets.map((asset) => (
                      <span
                        key={asset}
                        className="text-xs font-semibold bg-white bg-opacity-60 px-2 py-1 rounded"
                      >
                        {asset}
                      </span>
                    ))}
                  </div>

                  <div className="space-y-2 mb-3 p-2 bg-white bg-opacity-50 rounded">
                    <p className="text-xs text-gray-700 italic">
                      "{topic.topComment}"
                    </p>
                    <div className="flex items-center gap-1">
                      <Heart className="w-3 h-3 text-red-600" />
                      <p className="text-xs text-gray-600">
                        {topic.commentLikes.toLocaleString()} likes
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-gray-600">Sentimento:</span>
                      <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${
                            topic.sentiment === 'positive' ? 'bg-green-600' :
                            topic.sentiment === 'neutral' ? 'bg-yellow-600' :
                            'bg-red-600'
                          }`}
                          style={{ width: `${topic.sentimentScore}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold">{topic.sentimentScore}%</span>
                    </div>
                    <div className={`text-xs font-bold px-2 py-1 rounded border ${getImpactColor(topic.impact)}`}>
                      {topic.impact}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-xs text-blue-900">
                <strong>Resumo:</strong> Mercado discute RF positivamente (88%), mas preocupa-se com câmbio (35% negativo).
              </p>
            </div>
          </div>

          {/* Instagram Card */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-4 border-b-2 border-pink-200">
              <div className="w-8 h-8 bg-gradient-to-br from-pink-500 to-purple-600 rounded-full flex items-center justify-center text-white">
                <Instagram className="w-4 h-4" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Instagram</h3>
              <span className="text-xs font-semibold text-gray-600 ml-auto">Visual</span>
            </div>

            <div className="space-y-3">
              {socialMediaTopics.instagram.map((topic) => (
                <div
                  key={topic.id}
                  className={`p-4 rounded-lg border-2 transition hover:shadow-md cursor-pointer ${getSentimentColor(topic.sentiment)}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <p className="font-bold text-sm">{topic.topic}</p>
                      <p className="text-xs opacity-75 mt-1">{topic.description}</p>
                    </div>
                    <span className="text-lg ml-2">{getTrendIcon(topic.trend)}</span>
                  </div>

                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    {topic.relatedAssets.map((asset) => (
                      <span
                        key={asset}
                        className="text-xs font-semibold bg-white bg-opacity-60 px-2 py-1 rounded"
                      >
                        {asset}
                      </span>
                    ))}
                  </div>

                  <div className="space-y-2 mb-3 p-2 bg-white bg-opacity-50 rounded">
                    <p className="text-xs text-gray-700 italic">
                      "{topic.topComment}"
                    </p>
                    <div className="flex items-center gap-1">
                      <Heart className="w-3 h-3 text-red-600" />
                      <p className="text-xs text-gray-600">
                        {topic.commentLikes.toLocaleString()} likes
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-gray-600">Sentimento:</span>
                      <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${
                            topic.sentiment === 'positive' ? 'bg-green-600' :
                            topic.sentiment === 'neutral' ? 'bg-yellow-600' :
                            'bg-red-600'
                          }`}
                          style={{ width: `${topic.sentimentScore}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold">{topic.sentimentScore}%</span>
                    </div>
                    <div className={`text-xs font-bold px-2 py-1 rounded border ${getImpactColor(topic.impact)}`}>
                      {topic.impact}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 bg-pink-50 border border-pink-200 rounded-lg">
              <p className="text-xs text-pink-900">
                <strong>Resumo:</strong> Conteúdo visual com alto engajamento. Público jovem e engajado (85% positivo).
              </p>
            </div>
          </div>

          {/* TikTok Card */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-4 border-b-2 border-black">
              <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center text-white">
                <Music className="w-4 h-4" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">TikTok</h3>
              <span className="text-xs font-semibold text-gray-600 ml-auto">Viral</span>
            </div>

            <div className="space-y-3">
              {socialMediaTopics.tiktok.map((topic) => (
                <div
                  key={topic.id}
                  className={`p-4 rounded-lg border-2 transition hover:shadow-md cursor-pointer ${getSentimentColor(topic.sentiment)}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <p className="font-bold text-sm">{topic.topic}</p>
                      <p className="text-xs opacity-75 mt-1">{topic.description}</p>
                    </div>
                    <span className="text-lg ml-2">{getTrendIcon(topic.trend)}</span>
                  </div>

                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    {topic.relatedAssets.map((asset) => (
                      <span
                        key={asset}
                        className="text-xs font-semibold bg-white bg-opacity-60 px-2 py-1 rounded"
                      >
                        {asset}
                      </span>
                    ))}
                  </div>

                  <div className="space-y-2 mb-3 p-2 bg-white bg-opacity-50 rounded">
                    <p className="text-xs text-gray-700 italic">
                      "{topic.topComment}"
                    </p>
                    <div className="flex items-center gap-1">
                      <Heart className="w-3 h-3 text-red-600" />
                      <p className="text-xs text-gray-600">
                        {topic.commentLikes.toLocaleString()} likes
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-gray-600">Sentimento:</span>
                      <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${
                            topic.sentiment === 'positive' ? 'bg-green-600' :
                            topic.sentiment === 'neutral' ? 'bg-yellow-600' :
                            'bg-red-600'
                          }`}
                          style={{ width: `${topic.sentimentScore}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold">{topic.sentimentScore}%</span>
                    </div>
                    <div className={`text-xs font-bold px-2 py-1 rounded border ${getImpactColor(topic.impact)}`}>
                      {topic.impact}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
              <p className="text-xs text-gray-700">
                <strong>Resumo:</strong> Conteúdo curto e viral. Público Gen Z muito engajado (90% positivo).
              </p>
            </div>
          </div>

          {/* Resumo Geral */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-4 border-b-2 border-purple-200">
              <BarChart3 className="w-5 h-5 text-purple-600" />
              <h3 className="text-lg font-bold text-gray-900">Resumo</h3>
            </div>

            <div className="space-y-3">
              <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border-2 border-green-200">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  <p className="text-xs font-bold text-green-900">Sentimento Geral</p>
                </div>
                <p className="text-2xl font-bold text-green-600">Positivo</p>
                <p className="text-xs text-green-800 mt-2">72% das conversas</p>
              </div>

              <div className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg border-2 border-blue-200">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="w-4 h-4 text-blue-600" />
                  <p className="text-xs font-bold text-blue-900">Rede Mais Engajada</p>
                </div>
                <p className="text-2xl font-bold text-blue-600">TikTok</p>
                <p className="text-xs text-blue-800 mt-2">90% positivo, Gen Z</p>
              </div>

              <div className="p-4 bg-gradient-to-br from-orange-50 to-amber-50 rounded-lg border-2 border-orange-200">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-orange-600" />
                  <p className="text-xs font-bold text-orange-900">Mudança de Cabeça</p>
                </div>
                <p className="text-2xl font-bold text-orange-600">+15%</p>
                <p className="text-xs text-orange-800 mt-2">Mais otimistas</p>
              </div>

              <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg border-2 border-purple-200">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-4 h-4 text-purple-600" />
                  <p className="text-xs font-bold text-purple-900">Tópico Mais Quente</p>
                </div>
                <p className="text-lg font-bold text-purple-600">Renda Fixa</p>
                <p className="text-xs text-purple-800 mt-2">88% positivo</p>
              </div>
            </div>

            <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
              <div className="flex gap-2">
                <Lightbulb className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-purple-900">
                  <strong>Insight:</strong> Renda Fixa domina todas as redes. TikTok é a mais engajada. Oportunidade de crescimento em conteúdo visual.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SEÇÃO E: Copilot Chat */}
      <CopilotChatCard topics={socialMediaTopics.twitter.slice(0, 3)} />

      {/* SEÇÃO F: Análise de Impacto */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <BarChart3 className="w-5 h-5 text-blue-600" />
          <h2 className="text-xl font-bold text-gray-900">Análise de Impacto no Sentimento do Mercado</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-3 bg-white rounded-lg border border-blue-200">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              <p className="text-xs font-semibold text-gray-600">Sentimento Geral</p>
            </div>
            <p className="text-2xl font-bold text-blue-600">Positivo</p>
            <p className="text-xs text-gray-600 mt-1">72% das conversas são positivas</p>
          </div>

          <div className="p-3 bg-white rounded-lg border border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-green-600" />
              <p className="text-xs font-semibold text-gray-600">Mudança de Cabeça</p>
            </div>
            <p className="text-2xl font-bold text-green-600">+15%</p>
            <p className="text-xs text-gray-600 mt-1">Mais pessoas otimistas que ontem</p>
          </div>

          <div className="p-3 bg-white rounded-lg border border-orange-200">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-4 h-4 text-orange-600" />
              <p className="text-xs font-semibold text-gray-600">Volatilidade</p>
            </div>
            <p className="text-2xl font-bold text-orange-600">Média</p>
            <p className="text-xs text-gray-600 mt-1">Mercado em compasso de espera</p>
          </div>
        </div>
      </div>

      {/* Painel Lateral */}
      <BussolaSidebar 
        product={selectedProduct} 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
      />

      {/* Post Modal */}
      <SocialMediaPostModal 
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        topic={selectedTopic}
      />
    </div>
  );
}