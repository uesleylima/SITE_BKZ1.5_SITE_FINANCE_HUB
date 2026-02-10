import React, { useState, useMemo, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useMapaFilters } from '@/hooks/useMapaFilters';
import { normalizeOpportunity } from '@/utils/opportunityNormalizer';
import { opportunityService } from '@/services/opportunityService';
import { useNavigate } from 'react-router-dom';

// Components
import MapaFiltros from '@/components/MapaFiltros';
import MapaTabs from '@/components/MapaTabs';
import OpportunityDetail from '@/components/OpportunityDetail';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Search, ArrowUpRight, Shield, Bookmark, BookmarkPlus, Menu as MenuIcon, X } from 'lucide-react';
import { cn } from '@/lib/utils';

// Visualizations
import MapaBubble from '@/components/visualizations/MapaBubble';
import MapaHeatmap from '@/components/visualizations/MapaHeatmap';
import MapaTreemap from '@/components/visualizations/MapaTreemap';
import MapaTimeline from '@/components/visualizations/MapaTimeline';

export default function MapaOportunidadesGrid() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  // Custom Hook for Filters
  const { filters, updateFilter, resetFilters, isLoaded: filtersLoaded } = useMapaFilters(user);

  // Local State
  const [loading, setLoading] = useState(true);
  const [opportunities, setOpportunities] = useState([]);
  const [watchlist, setWatchlist] = useState(new Set());
  const [viewMode, setViewMode] = useState('cards'); 
  const [selectedOpportunity, setSelectedOpportunity] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Fetch Data
  useEffect(() => {
    const fetchData = async () => {
        setLoading(true);
        try {
            // 1. Fetch Opportunities
            const { data: rawOpps, error } = await supabase
                .from('opportunities')
                .select('*')
                .eq('is_active', true)
                .order('created_at', { ascending: false });
            
            if (error) throw error;

            // 2. Fetch User Profile for Normalization (BKZ Score calculation depends on it)
            const { data: profile } = await supabase
                .from('profiles')
                .select('*')
                .eq('user_id', user.id)
                .maybeSingle();

            // 3. Normalize
            const normalized = rawOpps.map(o => normalizeOpportunity(o, profile || { risk_profile: 'Moderado' }));
            setOpportunities(normalized);

            // 4. Watchlist
            const { data: wl } = await supabase.from('watchlists').select('opportunity_id').eq('user_id', user.id);
            if(wl) setWatchlist(new Set(wl.map(w => w.opportunity_id)));

        } catch (err) {
            console.error(err);
            toast({ variant: 'destructive', title: 'Erro ao carregar', description: err.message });
        } finally {
            setLoading(false);
        }
    };
    if (user) fetchData();
  }, [user]);

  // Filtering Logic - Using the centralized service for complex logic
  const filteredData = useMemo(() => {
    let results = opportunityService.filterOpportunities(opportunities, filters);
    
    // Watchlist View Special Case
    if (viewMode === 'watchlist') {
       results = results.filter(opp => watchlist.has(opp.id));
    }

    return results;
  }, [opportunities, filters, viewMode, watchlist]);

  // Handlers
  const toggleWatchlist = async (e, id) => {
    e.stopPropagation();
    const newSet = new Set(watchlist);
    const isAdding = !newSet.has(id);
    
    if (isAdding) newSet.add(id); else newSet.delete(id);
    setWatchlist(newSet);

    try {
        if (isAdding) {
            await supabase.from('watchlists').insert({ user_id: user.id, opportunity_id: id });
        } else {
            await supabase.from('watchlists').delete().eq('user_id', user.id).eq('opportunity_id', id);
        }
    } catch(e) {
        console.error(e);
    }
  };

  const handleClose = () => {
    navigate('/dashboard');
  };

  const renderContent = () => {
    if (loading) return <div className="flex h-full items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-red-500" /></div>;
    if (filteredData.length === 0) return <div className="flex flex-col h-full items-center justify-center text-slate-500"><Search className="w-12 h-12 mb-4 opacity-20"/> <p>Nenhuma oportunidade encontrada.</p><Button variant="link" onClick={resetFilters} className="text-red-400">Limpar Filtros</Button></div>;

    switch(viewMode) {
        case 'mapa': return <MapaBubble opportunities={filteredData} onSelectOpportunity={setSelectedOpportunity} />;
        case 'heatmap': return <MapaHeatmap opportunities={filteredData} onSelectOpportunity={setSelectedOpportunity} />;
        case 'treemap': return <MapaTreemap opportunities={filteredData} onSelectOpportunity={setSelectedOpportunity} />;
        case 'timeline': return <MapaTimeline opportunities={filteredData} onSelectOpportunity={setSelectedOpportunity} />;
        case 'watchlist': 
        case 'cards':
        default:
            return (
                <ScrollArea className="h-full p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 pb-20">
                        {filteredData.map(opp => (
                            <Card 
                                key={opp.id} 
                                onClick={() => setSelectedOpportunity(opp)}
                                className="group relative bg-[#1f2937] border-0 overflow-hidden cursor-pointer hover:shadow-2xl transition-all hover:-translate-y-1 shadow-lg flex flex-col h-[280px]"
                            >
                                {/* Colored Left Border */}
                                <div className={cn("absolute left-0 top-0 bottom-0 w-1.5", 
                                    opp.risk_level === 'Alto' ? 'bg-red-500' : opp.risk_level === 'Baixo' ? 'bg-green-500' : 'bg-yellow-500'
                                )}/>
                                
                                {/* Dream Map Indicator (Top Right) */}
                                {opp.dream_map && opp.dream_map.length > 0 && (
                                   <div className="absolute top-0 right-0 p-1">
                                      <div className="w-2 h-2 rounded-full bg-blue-400 shadow-glow animate-pulse" title="Oportunidade alinhada com seus sonhos"></div>
                                   </div>
                                )}

                                <div className="p-4 flex-1 flex flex-col">
                                    <div className="flex justify-between items-start mb-2 pl-2">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-black text-white text-lg">{opp.ticker || 'UNKNOWN'}</h3>
                                                <Badge className="bg-red-500 text-white text-[10px] h-4 px-1 rounded-sm">BKZ {opp.bkz_score}</Badge>
                                            </div>
                                            <p className="text-xs text-slate-400 font-medium">{opp.company}</p>
                                        </div>
                                        <Button size="icon" variant="ghost" className="h-6 w-6 text-slate-500 hover:text-red-400 -mt-1 -mr-1" onClick={(e) => toggleWatchlist(e, opp.id)}>
                                            {watchlist.has(opp.id) ? <Bookmark className="w-4 h-4 fill-current" /> : <BookmarkPlus className="w-4 h-4" />}
                                        </Button>
                                    </div>
                                    
                                    <div className="flex gap-1 mb-4 pl-2 flex-wrap">
                                        <Badge variant="outline" className="border-slate-600 text-slate-400 text-[10px] py-0 h-4">{opp.thesis_category}</Badge>
                                        <Badge variant="outline" className="border-slate-600 text-slate-400 text-[10px] py-0 h-4">{opp.asset_class}</Badge>
                                        {opp.dream_map && opp.dream_map.length > 0 && (
                                           <Badge variant="outline" className="border-blue-500 text-blue-400 text-[10px] py-0 h-4">Sonho</Badge>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 mb-4 pl-2">
                                        <div>
                                            <p className="text-[10px] text-slate-500 font-bold uppercase">Retorno</p>
                                            <p className="text-green-400 font-bold text-lg">{opp.formatted_return}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-slate-500 font-bold uppercase">Risco</p>
                                            <p className="text-yellow-500 font-bold text-lg">{opp.formatted_risk}</p>
                                        </div>
                                    </div>

                                    <p className="text-xs text-slate-300 pl-2 line-clamp-2 mb-4 flex-1">
                                        {opp.description || opp.thesis_summary}
                                    </p>
                                </div>

                                <div className="bg-[#111827] p-3 flex justify-between items-center border-t border-slate-700/50 pl-5">
                                    <div className="flex items-center gap-2 text-slate-400 text-xs font-bold">
                                        <Shield className="w-3 h-3" /> {opp.house}
                                    </div>
                                    <span className="text-red-500 text-xs font-bold flex items-center group-hover:underline">
                                        Detalhes <ArrowUpRight className="w-3 h-3 ml-1" />
                                    </span>
                                </div>
                            </Card>
                        ))}
                    </div>
                </ScrollArea>
            );
    }
  };

  return (
    <div className="flex h-[calc(100vh-64px)] bg-[#0f172a] text-white overflow-hidden">
        {/* Sidebar */}
        <div className={cn("transition-all duration-300 ease-in-out border-r border-slate-800 z-10", sidebarOpen ? "w-72" : "w-0 overflow-hidden")}>
             <MapaFiltros filters={filters} updateFilter={updateFilter} resetFilters={resetFilters} />
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#0f172a]">
             {/* Main Header */}
             <div className="h-16 border-b border-slate-700/50 flex items-center justify-between px-6 bg-[#1e293b]">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)} className="text-slate-400 hover:text-white">
                        <MenuIcon className="w-5 h-5" />
                    </Button>
                    <div>
                        <h1 className="text-xl font-black text-white flex items-center gap-2">
                            MAPA DE OPORTUNIDADES
                            <Badge className="bg-red-600 text-[10px] border-0">PHASE 3</Badge>
                        </h1>
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                           <span>Perfil: <span className="text-green-400 font-bold">{filters.riskProfile}</span></span>
                           <span className="w-1 h-1 bg-slate-500 rounded-full"/>
                           <span>Encontradas: <span className="text-white font-bold">{filteredData.length}</span></span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <MapaTabs activeTab={viewMode} onTabChange={setViewMode} />
                    
                    {/* Botão X para Fechar */}
                    <div className="h-6 w-px bg-slate-700 mx-2" />
                    <Button 
                       variant="ghost" 
                       size="icon" 
                       onClick={handleClose} 
                       className="text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                       title="Fechar Mapa"
                    >
                       <X className="w-6 h-6" />
                    </Button>
                </div>
             </div>

             {/* Content */}
             <div className="flex-1 overflow-hidden relative">
                {renderContent()}
             </div>
        </div>

        {/* Drawer */}
        <OpportunityDetail 
            opportunity={selectedOpportunity} 
            open={!!selectedOpportunity} 
            onClose={() => setSelectedOpportunity(null)}
            onToggleWatchlist={toggleWatchlist}
            isWatched={selectedOpportunity ? watchlist.has(selectedOpportunity.id) : false}
        />
    </div>
  );
}