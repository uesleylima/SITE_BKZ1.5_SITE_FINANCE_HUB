import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, Landmark, CandlestickChart, ShieldCheck, Megaphone, PiggyBank, Briefcase, ArrowRight, Star, Info, Loader2, X } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient'; // Import supabase directly for the query
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';

// Category Configuration with slug-based IDs matching DB constraints
const CATEGORIES = [
  {
    id: 'fundos',
    label: 'Fundos',
    icon: TrendingUp,
    gradient: 'from-blue-600 to-cyan-500',
    description: 'Gestão profissional para diversificar sua carteira.'
  },
  {
    id: 'renda-fixa',
    label: 'Renda Fixa',
    icon: Landmark,
    gradient: 'from-emerald-600 to-green-500',
    description: 'Segurança e previsibilidade para seu patrimônio.'
  },
  {
    id: 'acoes-opcoes-futuros',
    label: 'Renda Variável',
    icon: CandlestickChart,
    gradient: 'from-violet-600 to-purple-500',
    description: 'Potencialize seus ganhos com ativos da bolsa.'
  },
  {
    id: 'coe',
    label: 'COE',
    icon: ShieldCheck,
    gradient: 'from-amber-600 to-orange-500',
    description: 'Certificados de Operações Estruturadas com capital protegido.'
  },
  {
    id: 'ofertas-publicas',
    label: 'Ofertas Públicas',
    icon: Megaphone,
    gradient: 'from-rose-600 to-pink-500',
    description: 'Participe de IPOs e Follow-ons exclusivos.'
  },
  {
    id: 'tesouro-direto',
    label: 'Tesouro Direto',
    icon: PiggyBank,
    gradient: 'from-yellow-500 to-amber-400',
    description: 'Títulos públicos federais 100% garantidos.'
  },
  {
    id: 'previdencia',
    label: 'Previdência',
    icon: Briefcase,
    gradient: 'from-indigo-600 to-blue-500',
    description: 'Planeje seu futuro com benefícios fiscais.'
  }
];

export default function InvestimentosMelhoresOportunidades() {
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0].id);
  const [opportunities, setOpportunities] = useState({});
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const fetchOpportunities = async () => {
    setLoading(true);
    try {
      // Direct query to Supabase with proper filtering
      const { data, error } = await supabase
        .from('investment_opportunities')
        .select('*')
        .eq('is_active', true) // Only show active opportunities
        .order('priority', { ascending: false });

      if (error) throw error;

      // Group by category
      const groupedData = (data || []).reduce((acc, item) => {
        if (!acc[item.category]) acc[item.category] = [];
        acc[item.category].push(item);
        return acc;
      }, {});

      // Ensure all categories exist in state even if empty
      const fullGroupedData = CATEGORIES.reduce((acc, cat) => {
        acc[cat.id] = groupedData[cat.id] || [];
        return acc;
      }, {});
      
      setOpportunities(fullGroupedData);
    } catch (error) {
      console.error("Failed to load opportunities", error);
      toast({
        title: "Erro ao carregar",
        description: "Não foi possível buscar as oportunidades. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApply = (title) => {
    toast({
      title: "Solicitação Iniciada",
      description: `Você demonstrou interesse em "${title}". Um assessor entrará em contato.`,
    });
  };

  const handleGoBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const renderOpportunityCard = (opp) => (
    <motion.div
      key={opp.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="group relative bg-white border border-slate-200 rounded-xl p-5 hover:shadow-lg transition-all duration-300 hover:border-blue-200"
    >
      {opp.highlight && (
        <div className="absolute top-0 right-0">
          <Badge className="rounded-bl-xl rounded-tr-xl bg-gradient-to-r from-yellow-500 to-amber-500 text-white border-none px-3 py-1">
            <Star className="w-3 h-3 mr-1 fill-white" /> Destaque
          </Badge>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-6">
        {/* Main Content */}
        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-2">
            {opp.subcategory && (
               <Badge variant="secondary" className="bg-slate-100 text-slate-700 capitalize">
                  {opp.subcategory.replace('-', ' ')}
               </Badge>
            )}
            {opp.metadata?.risk && (
              <Badge variant="outline" className={`
                ${opp.metadata.risk.includes('Baixo') ? 'text-green-600 border-green-200 bg-green-50' : 
                  opp.metadata.risk.includes('Médio') ? 'text-yellow-600 border-yellow-200 bg-yellow-50' :
                  'text-red-600 border-red-200 bg-red-50'}
              `}>
                Risco: {opp.metadata.risk}
              </Badge>
            )}
            {opp.tags?.map((tag, i) => (
              <span key={i} className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                {tag}
              </span>
            ))}
          </div>

          <div>
            <h3 className="text-lg font-bold text-slate-800 group-hover:text-blue-700 transition-colors">
              {opp.title}
            </h3>
            <p className="text-sm text-slate-600 mt-1 leading-relaxed">
              {opp.description}
            </p>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-slate-100">
            {Object.entries(opp.metadata || {}).map(([key, value]) => {
              if (key === 'risk') return null;
              // Format key
              const label = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
              return (
                <div key={key}>
                  <p className="text-xs text-slate-400 font-medium">{label}</p>
                  <p className="text-sm font-semibold text-slate-700">{value}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Column */}
        <div className="flex flex-col justify-center gap-3 md:w-48 shrink-0 md:border-l md:border-slate-100 md:pl-6">
          <Button 
            className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
            onClick={() => handleApply(opp.title)}
          >
            Aplicar Agora
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
          <Button variant="outline" className="w-full border-slate-300 text-slate-600 hover:bg-slate-50">
            <Info className="w-4 h-4 mr-2" />
            Ver Detalhes
          </Button>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      <div className="max-w-[1400px] mx-auto space-y-8 px-6 md:px-8 lg:px-12 py-8 md:py-10 lg:py-12">
        
        {/* Header with Back Button */}
        <div className="flex justify-between items-start mb-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
              Melhores Oportunidades
            </h1>
            <p className="text-slate-600 text-lg max-w-2xl">
              Explore nossa seleção curada de investimentos para todos os perfis e objetivos.
              Atualizado diariamente pelos nossos especialistas.
            </p>
          </div>
          <button 
            onClick={handleGoBack} 
            className="rounded-full text-slate-500 hover:bg-slate-200 hover:text-slate-900 transition-colors duration-200 p-2"
            aria-label="Voltar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Cards (Navigation) */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`
                  relative overflow-hidden rounded-xl p-4 text-left transition-all duration-300
                  flex flex-col justify-between h-32 group
                  ${isActive ? 'shadow-lg scale-[1.02] ring-2 ring-offset-2 ring-blue-500' : 'bg-white hover:bg-slate-50 border border-slate-200 shadow-sm'}
                `}
              >
                {isActive && (
                  <div className={`absolute inset-0 bg-gradient-to-br ${cat.gradient} opacity-10`} />
                )}
                
                <div className={`p-2 rounded-lg w-fit mb-2 ${isActive ? `bg-gradient-to-br ${cat.gradient} text-white` : 'bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-blue-600'}`}>
                  <Icon className="w-5 h-5" />
                </div>
                
                <div>
                  <span className={`block text-sm font-bold leading-tight ${isActive ? 'text-blue-700' : 'text-slate-700'}`}>
                    {cat.label}
                  </span>
                  <span className="text-[10px] text-slate-500 mt-1 line-clamp-2 leading-none opacity-80">
                    {cat.description}
                  </span>
                </div>
                
                {/* Active Indicator Bar */}
                {isActive && (
                  <motion.div 
                    layoutId="activeTab"
                    className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${cat.gradient}`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Main Content Area */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 min-h-[500px] overflow-hidden">
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center p-20 text-slate-400">
              <Loader2 className="w-10 h-10 animate-spin mb-4 text-blue-500" />
              <p>Carregando oportunidades...</p>
            </div>
          ) : (
            <div className="p-6 md:p-8">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    {CATEGORIES.find(c => c.id === activeCategory)?.label}
                    <Badge variant="secondary" className="bg-blue-50 text-blue-700">
                      {opportunities[activeCategory]?.length || 0} Disponíveis
                    </Badge>
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    {CATEGORIES.find(c => c.id === activeCategory)?.description}
                  </p>
                </div>
                
                {/* Filter Controls (Placeholder) */}
                <div className="hidden md:flex gap-2">
                  <Button variant="outline" size="sm" className="text-xs h-8">Filtros</Button>
                  <Button variant="outline" size="sm" className="text-xs h-8">Ordenar por</Button>
                </div>
              </div>

              <div className="space-y-4">
                <AnimatePresence mode="wait">
                  {opportunities[activeCategory]?.length > 0 ? (
                    opportunities[activeCategory].slice(0, 5).map((opp) => renderOpportunityCard(opp))
                  ) : (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center py-20 bg-slate-50 rounded-xl border-dashed border-2 border-slate-200"
                    >
                      <PiggyBank className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-slate-700">Nenhuma oportunidade encontrada</h3>
                      <p className="text-slate-500 text-sm max-w-md mx-auto mt-2">
                        Não encontramos investimentos disponíveis nesta categoria no momento. Tente outra categoria ou volte mais tarde.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}