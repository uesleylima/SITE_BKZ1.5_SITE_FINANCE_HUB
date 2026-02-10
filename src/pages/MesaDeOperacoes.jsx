import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { 
  Loader2, 
  X, 
  Clock, 
  Target, 
  ShieldAlert, 
  BarChart2, 
  BookOpen, 
  TrendingUp,
  Search,
  Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';

// New Grid Components
import TopbarGrid from '@/components/grid/TopbarGrid';
import SidebarFilter from '@/components/grid/SidebarFilter';
import CardAsset from '@/components/grid/CardAsset';
import BadgeScore from '@/components/grid/BadgeScore';

export default function MesaDeOperacoes() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  // Layout State
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedAsset, setSelectedAsset] = useState(null);
  
  // Data State
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filter State
  const [activeTab, setActiveTab] = useState('DAY_TRADE');
  const [viewMode, setViewMode] = useState('grid');
  const [watchlist, setWatchlist] = useState(new Set());
  const [filters, setFilters] = useState({
    search: '',
    universe: 'TODOS',
    minScore: 0,
    highLiquidityOnly: false,
    volatilityOnly: false
  });

  // Fetch Data
  useEffect(() => {
    fetchOpportunities();
    fetchWatchlist();
  }, [activeTab]);

  const fetchOpportunities = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('rv_oportunidades')
        .select('*')
        .eq('tipo_operacao', activeTab)
        .eq('status', 'ativo')
        .order('bkz_score', { ascending: false });

      if (error) throw error;
      setOpportunities(data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar oportunidades",
        description: "Não foi possível sincronizar com a mesa de operações."
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchWatchlist = async () => {
    if (!user) return;
    // Mock watchlist fetch or implement real table call if exists
    // For now we use local state or empty
  };

  // Filtering Logic
  const filteredOpportunities = useMemo(() => {
    return opportunities.filter(opp => {
      // Search
      const matchesSearch = 
        opp.ticker.toLowerCase().includes(filters.search.toLowerCase()) || 
        opp.nome.toLowerCase().includes(filters.search.toLowerCase());
      
      // Universe
      const matchesUniverse = filters.universe === 'TODOS' || opp.universo === filters.universe;
      
      // Score
      const matchesScore = opp.bkz_score >= filters.minScore;
      
      // Liquidity
      const matchesLiquidity = !filters.highLiquidityOnly || opp.liquidez === 'ALTA';
      
      return matchesSearch && matchesUniverse && matchesScore && matchesLiquidity;
    });
  }, [opportunities, filters]);

  const handleWatchlistToggle = (id) => {
    const newWatchlist = new Set(watchlist);
    if (newWatchlist.has(id)) newWatchlist.delete(id);
    else newWatchlist.add(id);
    setWatchlist(newWatchlist);
    
    toast({
      title: newWatchlist.has(id) ? "Adicionado à Watchlist" : "Removido da Watchlist",
      description: "Sua lista de monitoramento foi atualizada.",
    });
  };

  return (
    <div className="flex flex-col h-screen bg-slate-900 text-slate-100 overflow-hidden font-sans">
      <TopbarGrid 
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        viewMode={viewMode}
        setViewMode={setViewMode}
      />

      <div className="flex flex-1 overflow-hidden pt-16">
        {/* Left Sidebar */}
        <AnimatePresence mode='wait'>
          {sidebarOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 288, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="border-r border-slate-800 z-10"
            >
              <SidebarFilter 
                filters={filters} 
                setFilters={setFilters} 
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0 bg-slate-900 relative">
          
          {/* KPI Header */}
          <div className="h-14 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900/50 backdrop-blur z-10">
             <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                   <span className="text-slate-500 font-medium">Encontrados:</span>
                   <Badge variant="secondary" className="bg-slate-800 text-slate-200 hover:bg-slate-700">
                      {filteredOpportunities.length}
                   </Badge>
                </div>
                <div className="h-4 w-px bg-slate-800" />
                <div className="flex items-center gap-2">
                   <span className="text-slate-500 font-medium">Estratégia:</span>
                   <span className="text-blue-400 font-bold">{activeTab.replace('_', ' ')}</span>
                </div>
             </div>
             
             <div className="flex items-center gap-2 text-xs text-slate-500">
                <Clock className="w-3.5 h-3.5" />
                <span>Atualizado: <span className="text-slate-300">Agora mesmo</span></span>
             </div>
          </div>

          {/* Grid Area */}
          <ScrollArea className="flex-1">
             <div className="p-6">
                {loading ? (
                   <div className="flex flex-col items-center justify-center h-64 gap-4">
                      <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
                      <p className="text-slate-500 animate-pulse">Carregando mercado...</p>
                   </div>
                ) : filteredOpportunities.length === 0 ? (
                   <div className="flex flex-col items-center justify-center h-64 gap-4 text-slate-500">
                      <Search className="w-12 h-12 opacity-20" />
                      <p>Nenhuma oportunidade encontrada com os filtros atuais.</p>
                      <Button 
                        variant="link" 
                        className="text-blue-400"
                        onClick={() => setFilters({
                          search: '', universe: 'TODOS', minScore: 0, 
                          highLiquidityOnly: false, volatilityOnly: false
                        })}
                      >
                        Limpar Filtros
                      </Button>
                   </div>
                ) : viewMode === 'grid' ? (
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
                      {filteredOpportunities.map(opp => (
                         <CardAsset 
                           key={opp.id} 
                           asset={opp} 
                           onClick={() => setSelectedAsset(opp)}
                           onWatchlistToggle={handleWatchlistToggle}
                           isWatched={watchlist.has(opp.id)}
                         />
                      ))}
                   </div>
                ) : (
                   <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                      <p>Modo de visualização em desenvolvimento. Use o modo Grid.</p>
                   </div>
                )}
             </div>
          </ScrollArea>
        </div>

        {/* Right Detail Panel */}
        <AnimatePresence>
          {selectedAsset && (
            <motion.div
              initial={{ x: 400, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 400, opacity: 0 }}
              className="w-[400px] border-l border-slate-800 bg-slate-900 shadow-2xl z-20 flex flex-col absolute right-0 top-16 bottom-0"
            >
               {/* Detail Header */}
               <div className="p-6 border-b border-slate-800 bg-slate-800/50">
                  <div className="flex justify-between items-start mb-4">
                     <div>
                        <div className="flex items-center gap-2 mb-1">
                           <h2 className="text-2xl font-bold text-white">{selectedAsset.ticker}</h2>
                           <BadgeScore score={selectedAsset.bkz_score} />
                        </div>
                        <p className="text-slate-400 text-sm">{selectedAsset.nome}</p>
                     </div>
                     <Button 
                       variant="ghost" 
                       size="icon" 
                       onClick={() => setSelectedAsset(null)}
                       className="text-slate-500 hover:text-white hover:bg-slate-700 -mr-2 -mt-2"
                     >
                        <X className="w-5 h-5" />
                     </Button>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 mt-4">
                     <div className="bg-slate-900 p-3 rounded-lg border border-slate-700">
                        <p className="text-[10px] text-slate-500 uppercase font-bold">Entrada Ideal</p>
                        <p className="text-lg font-mono font-bold text-white">R$ {selectedAsset.preco_entrada}</p>
                     </div>
                     <div className="bg-slate-900 p-3 rounded-lg border border-slate-700">
                        <p className="text-[10px] text-slate-500 uppercase font-bold">Risco / Retorno</p>
                        <p className="text-lg font-mono font-bold text-blue-400">
                           1 : {(selectedAsset.retorno_esperado / (selectedAsset.risco_perda || 1)).toFixed(1)}
                        </p>
                     </div>
                  </div>
               </div>

               {/* Detail Body */}
               <ScrollArea className="flex-1 p-6 space-y-6">
                  {/* Operation Plan */}
                  <div className="space-y-3">
                     <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2">
                        <Target className="w-4 h-4 text-blue-500" />
                        Plano de Operação
                     </h3>
                     <div className="bg-slate-800/50 rounded-xl p-4 space-y-3 border border-slate-700">
                        <div className="flex justify-between items-center border-b border-slate-700/50 pb-2">
                           <span className="text-sm text-slate-400">Alvo Final</span>
                           <span className="font-mono font-medium text-emerald-400">R$ {selectedAsset.preco_alvo}</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-slate-700/50 pb-2">
                           <span className="text-sm text-slate-400">Stop Loss</span>
                           <span className="font-mono font-medium text-red-400">R$ {selectedAsset.stop_loss}</span>
                        </div>
                        <div className="flex justify-between items-center pt-1">
                           <span className="text-sm text-slate-400">Retorno Est.</span>
                           <span className="font-mono font-medium text-emerald-400">+{selectedAsset.retorno_esperado}%</span>
                        </div>
                     </div>
                  </div>

                  {/* Thesis */}
                  <div className="space-y-3">
                     <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-purple-500" />
                        Tese de Investimento
                     </h3>
                     <p className="text-sm text-slate-400 leading-relaxed bg-slate-800/30 p-4 rounded-xl border border-slate-700">
                        {selectedAsset.tese || "Análise técnica aponta para continuidade do movimento de alta com rompimento de resistência chave. Volume financeiro corrobora a tese."}
                     </p>
                  </div>

                  {/* Tags */}
                  <div className="space-y-2">
                     <h3 className="text-xs font-bold text-slate-500 uppercase">Tags</h3>
                     <div className="flex flex-wrap gap-2">
                        {selectedAsset.tags?.map(tag => (
                           <Badge key={tag} variant="secondary" className="bg-slate-800 text-slate-300 hover:bg-slate-700 border-slate-700">
                              #{tag}
                           </Badge>
                        ))}
                        <Badge variant="secondary" className="bg-blue-900/20 text-blue-400 border-blue-900/40">
                           {selectedAsset.universo}
                        </Badge>
                     </div>
                  </div>
               </ScrollArea>

               {/* Footer Buttons */}
               <div className="p-4 border-t border-slate-800 bg-slate-900 space-y-3">
                  <Button className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold h-11">
                     Adicionar à Carteira
                  </Button>
                  <Button variant="outline" className="w-full border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white">
                     <BarChart2 className="w-4 h-4 mr-2" />
                     Ver Gráfico Avançado
                  </Button>
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}