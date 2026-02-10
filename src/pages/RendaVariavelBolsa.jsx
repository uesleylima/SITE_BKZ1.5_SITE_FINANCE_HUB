import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Search, 
  Filter, 
  LayoutGrid, 
  List, 
  Map, 
  Activity, 
  Zap, 
  BarChart2, 
  Clock, 
  Target, 
  ShieldAlert, 
  DollarSign,
  ChevronRight,
  ChevronDown,
  Info,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function RendaVariavelBolsa() {
  const [activeMode, setActiveMode] = useState('DAY_TRADE');
  const [viewMode, setViewMode] = useState('list'); // list, grid, map
  const [selectedOpportunity, setSelectedOpportunity] = useState(null);
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    universo: 'todos',
    setor: 'todos',
    risco: 'todos'
  });
  
  const { toast } = useToast();

  useEffect(() => {
    fetchOpportunities();
  }, [activeMode]);

  const fetchOpportunities = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('rv_oportunidades')
        .select('*')
        .eq('tipo_operacao', activeMode)
        .eq('status', 'ativo')
        .order('bkz_score', { ascending: false });

      if (error) throw error;
      setOpportunities(data || []);
      if (data && data.length > 0 && !selectedOpportunity) {
        setSelectedOpportunity(data[0]);
      }
    } catch (error) {
      console.error('Error fetching opportunities:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar dados",
        description: "Não foi possível buscar as oportunidades. Tente novamente."
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredOpportunities = opportunities.filter(op => {
    const matchesSearch = op.ticker.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          op.nome.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesUniverso = filters.universo === 'todos' || op.universo === filters.universo;
    // Add more filters as needed
    return matchesSearch && matchesUniverso;
  });

  const getRiskColor = (risk) => {
    if (risk < 2) return 'text-green-500 bg-green-50 border-green-200';
    if (risk < 5) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-500 bg-red-50 border-red-200';
  };

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-emerald-600 font-bold';
    if (score >= 70) return 'text-blue-600 font-semibold';
    return 'text-slate-600';
  };

  return (
    <div className="flex flex-col h-[calc(100vh-2rem)] bg-slate-50 overflow-hidden">
      
      {/* Top Bar */}
      <div className="flex-none bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Mesa de Operações</h1>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Mercado Aberto • Dados em tempo real (simulado)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
           <Tabs value={activeMode} onValueChange={setActiveMode} className="w-[400px]">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="DAY_TRADE">Day Trade</TabsTrigger>
                <TabsTrigger value="SWING_TRADE">Swing</TabsTrigger>
                <TabsTrigger value="POSITION_TRADE">Position</TabsTrigger>
              </TabsList>
            </Tabs>
            
            <div className="h-8 w-px bg-slate-200 mx-2" />
            
            <div className="flex bg-slate-100 rounded-lg p-1">
              <Button 
                variant="ghost" 
                size="sm" 
                className={cn("h-8 px-2", viewMode === 'list' && "bg-white shadow-sm text-blue-600")}
                onClick={() => setViewMode('list')}
              >
                <List className="w-4 h-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className={cn("h-8 px-2", viewMode === 'grid' && "bg-white shadow-sm text-blue-600")}
                onClick={() => setViewMode('grid')}
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className={cn("h-8 px-2", viewMode === 'map' && "bg-white shadow-sm text-blue-600")}
                onClick={() => setViewMode('map')}
              >
                <Map className="w-4 h-4" />
              </Button>
            </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Sidebar Filters */}
        <div className="w-64 bg-white border-r border-slate-200 p-4 flex flex-col gap-6 overflow-y-auto">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Buscar ticker..." 
              className="pl-9" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="space-y-4">
             <div>
               <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Universo</h3>
               <div className="space-y-1">
                 {['todos', 'BR', 'US', 'CRYPTO', 'FII'].map(u => (
                   <button
                    key={u}
                    onClick={() => setFilters({...filters, universo: u})}
                    className={cn(
                      "w-full text-left px-3 py-2 rounded-md text-sm transition-colors",
                      filters.universo === u ? "bg-blue-50 text-blue-700 font-medium" : "text-slate-600 hover:bg-slate-50"
                    )}
                   >
                     {u === 'todos' ? 'Todos os Ativos' : u}
                   </button>
                 ))}
               </div>
             </div>

             <div>
               <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Filtros Rápidos</h3>
               <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-sm text-slate-600">
                    <span>Alta Liquidez</span>
                    <Badge variant="outline" className="text-xs">ON</Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm text-slate-600">
                    <span>Score BKZ {'>'} 80</span>
                    <Badge variant="outline" className="text-xs">ON</Badge>
                  </div>
               </div>
             </div>
          </div>
        </div>

        {/* Center Grid */}
        <div className="flex-1 bg-slate-50 p-6 overflow-y-auto">
          {loading ? (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-48 w-full rounded-xl" />)}
             </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4">
               {filteredOpportunities.map((op) => (
                 <motion.div
                   key={op.id}
                   layoutId={`card-${op.id}`}
                   onClick={() => setSelectedOpportunity(op)}
                   className={cn(
                     "group relative bg-white rounded-xl border p-4 cursor-pointer transition-all duration-200 hover:shadow-md",
                     selectedOpportunity?.id === op.id ? "border-blue-500 ring-1 ring-blue-500 shadow-md" : "border-slate-200"
                   )}
                 >
                    <div className="flex justify-between items-start mb-3">
                       <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-700 text-sm">
                            {op.ticker.substring(0,2)}
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-900">{op.ticker}</h3>
                            <p className="text-xs text-slate-500 truncate max-w-[120px]">{op.nome}</p>
                          </div>
                       </div>
                       <Badge className={cn("text-xs font-mono", getRiskColor(op.risco_perda))}>
                         Score {op.bkz_score}
                       </Badge>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mb-4">
                       <div className="text-center p-2 bg-slate-50 rounded-lg">
                          <p className="text-[10px] text-slate-500 uppercase">Potencial</p>
                          <p className="font-bold text-green-600 text-sm">+{op.retorno_esperado}%</p>
                       </div>
                       <div className="text-center p-2 bg-slate-50 rounded-lg">
                          <p className="text-[10px] text-slate-500 uppercase">Risco</p>
                          <p className="font-bold text-red-500 text-sm">-{op.risco_perda}%</p>
                       </div>
                       <div className="text-center p-2 bg-slate-50 rounded-lg">
                          <p className="text-[10px] text-slate-500 uppercase">Alvo</p>
                          <p className="font-bold text-slate-700 text-sm">{op.preco_alvo}</p>
                       </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500">
                       <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {new Date(op.created_at).toLocaleDateString()}
                       </span>
                       <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 transition-colors" />
                    </div>
                 </motion.div>
               ))}
            </div>
          )}
        </div>

        {/* Right Details Panel */}
        <AnimatePresence mode="wait">
          {selectedOpportunity && (
            <motion.div 
              initial={{ x: 300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              className="w-96 bg-white border-l border-slate-200 shadow-xl overflow-y-auto z-20"
            >
               <div className="p-6 space-y-6">
                  {/* Header */}
                  <div className="flex justify-between items-start">
                     <div>
                        <Badge variant="outline" className="mb-2 border-blue-200 bg-blue-50 text-blue-700">
                           {selectedOpportunity.tipo_operacao.replace('_', ' ')}
                        </Badge>
                        <h2 className="text-3xl font-bold text-slate-900">{selectedOpportunity.ticker}</h2>
                        <p className="text-slate-500">{selectedOpportunity.nome}</p>
                     </div>
                     <div className="flex flex-col items-end">
                        <span className="text-xs text-slate-400 uppercase font-semibold">BKZ Score</span>
                        <span className={cn("text-3xl font-bold", getScoreColor(selectedOpportunity.bkz_score))}>
                           {selectedOpportunity.bkz_score}
                        </span>
                     </div>
                  </div>

                  <div className="h-px bg-slate-100" />

                  {/* Operation Plan */}
                  <div className="space-y-4">
                     <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                        <Target className="w-4 h-4 text-blue-500" />
                        Plano de Operação
                     </h3>
                     
                     <div className="bg-slate-50 rounded-xl p-4 space-y-3 border border-slate-100">
                        <div className="flex justify-between items-center">
                           <span className="text-sm text-slate-500">Entrada Ideal</span>
                           <span className="font-mono font-medium text-slate-900">R$ {selectedOpportunity.preco_entrada}</span>
                        </div>
                        <div className="flex justify-between items-center">
                           <span className="text-sm text-slate-500">Stop Loss</span>
                           <span className="font-mono font-medium text-red-600">R$ {selectedOpportunity.stop_loss}</span>
                        </div>
                        <div className="flex justify-between items-center">
                           <span className="text-sm text-slate-500">Alvo Final</span>
                           <span className="font-mono font-medium text-green-600">R$ {selectedOpportunity.preco_alvo}</span>
                        </div>
                        
                        <div className="pt-2 mt-2 border-t border-slate-200">
                           <div className="flex justify-between text-xs text-slate-400">
                              <span>Risco/Retorno</span>
                              <span>1 : {(selectedOpportunity.retorno_esperado / selectedOpportunity.risco_perda).toFixed(1)}</span>
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* Thesis */}
                  <div className="space-y-3">
                     <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-purple-500" />
                        Tese de Investimento
                     </h3>
                     <p className="text-sm text-slate-600 leading-relaxed bg-purple-50/50 p-4 rounded-xl border border-purple-100">
                        {selectedOpportunity.tese || "Análise técnica aponta para continuidade do movimento..."}
                     </p>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2">
                     {selectedOpportunity.tags?.map(tag => (
                        <Badge key={tag} variant="secondary" className="bg-slate-100 text-slate-600 hover:bg-slate-200">
                           #{tag}
                        </Badge>
                     ))}
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-4 space-y-3">
                     <Button className="w-full bg-blue-600 hover:bg-blue-700 h-12 text-base shadow-lg shadow-blue-200">
                        Adicionar à Carteira
                     </Button>
                     <Button variant="outline" className="w-full">
                        Ver Gráfico Avançado
                     </Button>
                  </div>
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// Missing Icon Component
function BookOpen({ className }) {
   return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
}