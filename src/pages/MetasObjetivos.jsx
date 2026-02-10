
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { metasService } from '@/services/metasService';
import { useFabiMetas } from '@/hooks/useFabiMetas';
import { supabase } from '@/lib/customSupabaseClient';

// Components
import MetasResumoCard from '@/components/metas/MetasResumoCard';
import CorridaDasMetasCard from '@/components/metas/CorridaDasMetasCard';
import MetaCardV2 from '@/components/metas/MetaCardV2';
import NovaMetaModal from '@/components/metas/NovaMetaModal';
import MetasTabs from '@/components/metas/MetasTabs';
import CelebracoesMetas from '@/components/metas/CelebracoesMetas';
import MetaTimelineDrawer from '@/components/metas/MetaTimelineDrawer';
import CriarMetaPorVozButton from '@/components/metas/CriarMetaPorVozButton';
import AportarModal from '@/components/metas/AportarModal';
import MetasFormConcluir from '@/components/metas/MetasFormConcluir';
import SugestoesEmailCard from '@/components/metas/SugestoesEmailCard';
import ImportarMetasModal from '@/components/metas/ImportarMetasModal';
import AporteAutomaticoModal from '@/components/metas/AporteAutomaticoModal';
import MapaDossonhosCard from '@/components/cockpit/MapaDossonhosCard';
import ZenMode from '@/components/financas/ZenMode';
import SugestoesInteligentesCard from '@/components/metas/SugestoesInteligentesCard';

// UI
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { 
  Target, Trophy, TrendingUp, Calendar, ArrowLeft, 
  Plus, Search, LayoutGrid, List as ListIcon, Sparkles, Upload, Eye, EyeOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const MetasObjetivos = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { celebrateMilestone } = useFabiMetas();

  // Data State
  const [metas, setMetas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [emailSugestoes, setEmailSugestoes] = useState([]);
  const [userProfileData, setUserProfileData] = useState(null);
  const [ignoredSuggestions, setIgnoredSuggestions] = useState([]);
  
  // Filters & View State
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('todas');
  const [viewMode, setViewMode] = useState('grid');
  
  // UI State
  const [celebration, setCelebration] = useState(null);
  
  // Zen Mode State
  const [zenModeActive, setZenModeActive] = useState(false);
  const [selectedMetaForZen, setSelectedMetaForZen] = useState(null);
  
  // Modals State
  const [isNovaMetaOpen, setIsNovaMetaOpen] = useState(false);
  const [isAddValueOpen, setIsAddValueOpen] = useState(false);
  const [isConcludeOpen, setIsConcludeOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isAporteModalOpen, setIsAporteModalOpen] = useState(false);
  
  const [selectedMeta, setSelectedMeta] = useState(null);
  const [prefilledMeta, setPrefilledMeta] = useState(null);

  // --- Fetch Data ---
  const fetchMetas = async () => {
    if (!user) return;
    try {
      const data = await metasService.getMetas(user.id);
      setMetas(data);
    } catch (error) {
      console.error(error);
      toast({ title: "Erro ao carregar metas", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const loadUserProfile = async () => {
    if (!user) return;
    try {
      // Fetch data concurrently for suggestion engine
      const [
        { data: entendendoVoce },
        { data: financasPessoais },
        { data: seuInvestimentos },
        { data: estruturaFamiliar }, // Assuming structure for saudeeFamilia
        { data: saudeeFamilia } // Fallback or additional table if exists
      ] = await Promise.all([
        supabase.from('entendendo_voce').select('*').eq('user_id', user.id).single(),
        supabase.from('financas_pessoais').select('*').eq('user_id', user.id).single(),
        supabase.from('seus_investimentos').select('*').eq('user_id', user.id).single(),
        supabase.from('estrutura_familiar').select('*').eq('user_id', user.id).single(),
        supabase.from('saude_familia').select('*').eq('user_id', user.id).single() // Attempting to fetch specific table
      ]);

      setUserProfileData({
        entendendoVoce,
        financasPessoais,
        seuInvestimentos,
        saudeeFamilia: saudeeFamilia || estruturaFamiliar // Prioritize specific table or fallback
      });

    } catch (error) {
      console.error("Erro ao carregar perfil para sugestões", error);
    }
  };

  const loadEmailSugestoes = async () => {
    if (!user) return;
    const suggestions = await metasService.getEmailSuggestions(user.id);
    setEmailSugestoes(suggestions);
  };

  useEffect(() => {
    if (user) {
      fetchMetas();
      loadEmailSugestoes();
      loadUserProfile();

      // Load ignored suggestions
      const storedIgnored = localStorage.getItem(`ignoredSuggestions_${user.id}`);
      if (storedIgnored) {
        setIgnoredSuggestions(JSON.parse(storedIgnored));
      }
    }
  }, [user]);

  // --- Suggestion Handlers ---
  const handleSuggestionCreate = (suggestionData) => {
    setSelectedMeta(null); // Ensure we are not in edit mode
    setPrefilledMeta(suggestionData);
    setIsNovaMetaOpen(true);
  };

  const handleSuggestionIgnore = (suggestionId) => {
    const newIgnored = [...ignoredSuggestions, suggestionId];
    setIgnoredSuggestions(newIgnored);
    localStorage.setItem(`ignoredSuggestions_${user.id}`, JSON.stringify(newIgnored));
    toast({ title: "Sugestão ocultada", duration: 2000 });
  };

  // --- Milestones Logic ---
  useEffect(() => {
    if (loading || metas.length === 0) return;
    // Milestone logic handled by useFabiMetas or manual checks if needed
  }, [metas, loading]);

  const handleCreateSuccess = () => {
    fetchMetas();
    setPrefilledMeta(null);
    if (metas.length === 0) {
      setCelebration({ type: 'primeira_meta', metaName: 'Sua Primeira Meta' });
    }
  };

  const handleEdit = (meta) => {
    setSelectedMeta(meta);
    setPrefilledMeta(null);
    setIsNovaMetaOpen(true);
  };

  const handleAddValue = (meta) => {
    setSelectedMeta(meta);
    setIsAddValueOpen(true);
  };

  const handleComplete = (meta) => {
    setSelectedMeta(meta);
    setIsConcludeOpen(true);
  };
  
  const handleOpenDrawer = (meta) => {
    setSelectedMeta(meta);
    setIsDrawerOpen(true);
  };

  const handleDelete = async (metaId) => {
    if (window.confirm("Tem certeza que deseja excluir esta meta?")) {
       try {
          await metasService.deleteMeta(metaId);
          toast({ title: "Meta excluída" });
          fetchMetas();
       } catch (err) {
          toast({ title: "Erro ao excluir", variant: "destructive" });
       }
    }
  };

  const handleSuggestionProcessed = () => {
    loadEmailSugestoes();
    fetchMetas();
  };

  const handleEnterZenMode = (meta) => {
    setSelectedMetaForZen(meta);
    setZenModeActive(true);
  };

  const handleExitZenMode = () => {
    setZenModeActive(false);
    setTimeout(() => setSelectedMetaForZen(null), 300); 
  };

  const toggleZenMode = () => {
    if (zenModeActive) {
      handleExitZenMode();
    } else {
      if (metas.length > 0) {
        const targetMeta = selectedMeta || metas[0];
        handleEnterZenMode(targetMeta);
      } else {
        toast({ title: "Crie uma meta primeiro", variant: "destructive" });
      }
    }
  };

  const filteredMetas = metas.filter(meta => 
    meta.titulo.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const getTabMetas = () => {
    if (activeTab === 'todas') return filteredMetas.filter(m => m.status !== 'completed');
    if (activeTab === 'concluidas') return filteredMetas.filter(m => m.status === 'completed');
    
    const mapping = {
      'curto': 'Curto Prazo',
      'medio': 'Médio Prazo',
      'longo': 'Longo Prazo'
    };
    return filteredMetas.filter(m => m.status !== 'completed' && m.categoria === mapping[activeTab]);
  };

  const displayMetas = getTabMetas();

  // Statistics
  const activeMetas = metas.filter(m => m.status !== 'completed');
  const totalConcluidas = metas.filter(m => m.status === 'completed').length;
  const totalValorAlvo = activeMetas.reduce((acc, curr) => acc + Number(curr.valor_meta), 0);
  const totalValorAtual = activeMetas.reduce((acc, curr) => acc + Number(curr.valor_atual), 0);
  const progressoGlobal = totalValorAlvo > 0 ? (totalValorAtual / totalValorAlvo) * 100 : 0;

  const counts = {
    todas: activeMetas.length,
    curto: activeMetas.filter(m => m.categoria === 'Curto Prazo').length,
    medio: activeMetas.filter(m => m.categoria === 'Médio Prazo').length,
    longo: activeMetas.filter(m => m.categoria === 'Longo Prazo').length,
    concluidas: totalConcluidas
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0f1729] overflow-y-auto text-slate-200 font-sans selection:bg-emerald-500/30">
      <Helmet>
        <title>Metas e Objetivos | BKZ Capital</title>
      </Helmet>

      <ZenMode 
        isActive={zenModeActive} 
        onClose={handleExitZenMode} 
        data={selectedMetaForZen}
        type="meta"
        title="Modo Foco da Meta"
      />

      <div className="fixed left-0 top-32 h-40 w-1 rounded-r-full bg-gradient-to-b from-cyan-400 via-blue-500 to-purple-600 blur-[2px] opacity-80" />

      <CelebracoesMetas 
        trigger={celebration} 
        type={celebration?.type} 
        onComplete={() => setCelebration(null)} 
      />

      <header className="sticky top-0 z-40 bg-[#0f1729]/80 backdrop-blur-xl border-b border-slate-800/60 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate('/dashboard')}
              className="text-slate-400 hover:text-white hover:bg-slate-800/50 group"
            >
              <ArrowLeft className="w-5 h-5 mr-2 transition-transform group-hover:-translate-x-1" />
              Voltar
            </Button>
            
            <div className="h-8 w-px bg-slate-800/80 hidden sm:block" />
            
            <div className="flex flex-col">
              <h1 className="text-xl font-bold text-white flex items-center gap-2">
                <Target className="w-5 h-5 text-emerald-500" />
                <span>Metas e Objetivos</span>
              </h1>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-[10px] font-bold text-emerald-500 tracking-wider">SISTEMA ONLINE</span>
              </div>
            </div>

            <div className="hidden md:flex ml-4">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      size="sm" 
                      variant="ghost"
                      onClick={toggleZenMode}
                      className={cn(
                        "rounded-full border border-purple-500/20 text-purple-400 hover:text-purple-300 hover:bg-purple-500/10",
                        zenModeActive && "bg-purple-500/20 border-purple-500/50 text-white"
                      )}
                    >
                       {zenModeActive ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
                       {zenModeActive ? 'Sair do Modo Zen' : 'Modo Zen'}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent><p>Alternar visualização imersiva</p></TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>

          <div className="flex items-center gap-4">
             <div className="hidden lg:block w-72 relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500/20 to-blue-500/20 rounded-full blur opacity-0 group-hover:opacity-100 transition duration-500"></div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-emerald-400 transition-colors" />
                  <Input 
                     placeholder="Buscar metas..." 
                     value={searchTerm}
                     onChange={e => setSearchTerm(e.target.value)}
                     className="h-10 bg-slate-950/80 border-slate-800 pl-10 rounded-full focus:ring-emerald-500/30 text-sm transition-all"
                  />
                </div>
             </div>
             
             <div className="flex items-center gap-3">
               <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
                 <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => setIsImportModalOpen(true)}
                          className="w-12 h-12 rounded-full bg-slate-800/50 border border-slate-700 text-blue-400 hover:text-white hover:bg-blue-600 hover:border-blue-400 shadow-lg transition-all"
                        >
                          <Upload className="w-5 h-5" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent><p>Importar JSON</p></TooltipContent>
                    </Tooltip>
                 </TooltipProvider>
               </motion.div>

               <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
                 <CriarMetaPorVozButton onMetaCreated={handleCreateSuccess} />
               </motion.div>
               
               <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
                 <Button 
                   onClick={() => { setSelectedMeta(null); setPrefilledMeta(null); setIsNovaMetaOpen(true); }}
                   className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-600 to-emerald-400 hover:from-emerald-500 hover:to-emerald-300 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)] border-0"
                 >
                   <Plus className="w-6 h-6" />
                 </Button>
               </motion.div>
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 pb-24 relative z-0">
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
           <MetasResumoCard 
              title="Metas Ativas" 
              value={activeMetas.length} 
              subtitle="Objetivos em curso" 
              icon={Target} 
              color="blue"
              delay={0.1}
           />
           <MetasResumoCard 
              title="Concluídas" 
              value={totalConcluidas} 
              subtitle="Total conquistado" 
              icon={Trophy} 
              color="yellow"
              delay={0.2}
           />
           <MetasResumoCard 
              title="Progresso" 
              value={progressoGlobal} 
              subtitle="Da carteira total" 
              icon={TrendingUp} 
              color="emerald"
              delay={0.3}
           />
           <MetasResumoCard 
              title="Valor Alvo" 
              value={totalValorAlvo} 
              subtitle="Montante planejado" 
              icon={Calendar} 
              color="purple"
              isCurrency={true}
              delay={0.4}
           />
        </div>

        {/* Intelligent Suggestions Engine */}
        <motion.div
           initial={{ opacity: 0, y: 10 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.2 }}
        >
           <SugestoesInteligentesCard 
             userData={userProfileData} 
             onCreateMeta={handleSuggestionCreate}
             onIgnoreSuggestion={handleSuggestionIgnore}
             ignoredSuggestions={ignoredSuggestions}
           />
        </motion.div>

        {emailSugestoes.length > 0 && (
           <SugestoesEmailCard 
             suggestions={emailSugestoes} 
             onProcessed={handleSuggestionProcessed} 
           />
        )}

        {activeMetas.length > 0 && activeTab !== 'concluidas' && (
          <motion.div
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: 0.5 }}
          >
             <CorridaDasMetasCard metas={activeMetas} isLoading={loading} />
          </motion.div>
        )}

        <div className="space-y-6">
           <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <MetasTabs activeTab={activeTab} onTabChange={setActiveTab} counts={counts} />
              
              <div className="flex bg-slate-900/50 p-1 rounded-lg border border-slate-800">
                <button 
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    "p-2 rounded-md transition-all",
                    viewMode === 'grid' ? "bg-slate-800 text-white shadow-sm" : "text-slate-500 hover:text-slate-300"
                  )}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => setViewMode('list')}
                  className={cn(
                    "p-2 rounded-md transition-all",
                    viewMode === 'list' ? "bg-slate-800 text-white shadow-sm" : "text-slate-500 hover:text-slate-300"
                  )}
                >
                  <ListIcon className="w-4 h-4" />
                </button>
              </div>
           </div>

           <div className="min-h-[400px]">
              {loading ? (
                 <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {[1,2,3].map(i => <div key={i} className="h-64 bg-slate-900/30 rounded-2xl animate-pulse border border-slate-800/50" />)}
                 </div>
              ) : displayMetas.length === 0 ? (
                 <div className="flex flex-col items-center justify-center py-24 text-center bg-gradient-to-br from-slate-900/50 to-slate-950/50 rounded-3xl border border-dashed border-slate-800/50 backdrop-blur-sm">
                    <div className="w-24 h-24 bg-slate-800/30 rounded-full flex items-center justify-center mb-6 shadow-inner ring-1 ring-slate-700/30">
                       <Target className="w-10 h-10 text-slate-600" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">
                       {searchTerm ? 'Nenhuma meta encontrada' : 'Lista vazia'}
                    </h3>
                    <p className="text-slate-500 max-w-sm mb-8 text-sm">
                       {searchTerm ? 'Tente buscar com outro termo.' : 'Seus sonhos precisam de um plano. Crie sua primeira meta agora!'}
                    </p>
                    {!searchTerm && (
                       <Button 
                         onClick={() => setIsNovaMetaOpen(true)} 
                         className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-6 h-auto text-lg rounded-full shadow-lg shadow-emerald-900/20"
                       >
                          <Sparkles className="w-5 h-5 mr-2" />
                          Criar Primeira Meta
                       </Button>
                    )}
                 </div>
              ) : (
                 // Standard Grid/List View
                 <div className={cn(
                    "grid gap-6",
                    viewMode === 'grid' ? "grid-cols-1 md:grid-cols-2 xl:grid-cols-3" : "grid-cols-1"
                 )}>
                    <AnimatePresence>
                       {displayMetas.map((meta, index) => (
                          <motion.div
                             key={meta.id}
                             layout
                             initial={{ opacity: 0, scale: 0.9 }}
                             animate={{ opacity: 1, scale: 1 }}
                             exit={{ opacity: 0, scale: 0.9 }}
                             transition={{ duration: 0.2, delay: index * 0.05 }}
                          >
                             <MetaCardV2 
                                meta={meta}
                                onClick={() => handleOpenDrawer(meta)}
                                onEdit={handleEdit}
                                onAddValue={handleAddValue}
                                onComplete={handleComplete}
                                onDelete={handleDelete}
                                onZenMode={handleEnterZenMode}
                             />
                             <div className="mt-2 text-right">
                                <Button 
                                  variant="link" 
                                  className="text-[10px] text-emerald-400 hover:text-emerald-300 p-0 h-auto"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedMeta(meta);
                                    setIsAporteModalOpen(true);
                                  }}
                                >
                                  Configurar Aporte Automático
                                </Button>
                             </div>
                          </motion.div>
                       ))}
                    </AnimatePresence>
                 </div>
              )}
           </div>
        </div>

        {activeMetas.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900/40 to-slate-950/40 backdrop-blur-md p-6 sm:p-8"
          >
             <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-purple-500/10 rounded-xl border border-purple-500/20">
                   <Sparkles className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                   <h2 className="text-xl font-bold text-white">Mapa dos Sonhos</h2>
                   <p className="text-sm text-slate-400">Visualize seus objetivos em destaque</p>
                </div>
             </div>

             <MapaDossonhosCard 
               meta={selectedMeta || activeMetas[0]} 
               allMetas={activeMetas}
               selectedIndex={0}
               onSelectMeta={(m) => {
                 setSelectedMeta(m);
                 const element = document.getElementById('mapa-sonhos-anchor');
                 if(element) element.scrollIntoView({ behavior: 'smooth' });
               }}
             />
             <div id="mapa-sonhos-anchor" className="h-1" />
          </motion.div>
        )}

      </main>

      <NovaMetaModal 
         open={isNovaMetaOpen} 
         onOpenChange={setIsNovaMetaOpen} 
         onSuccess={handleCreateSuccess}
         metaToEdit={selectedMeta}
         initialData={prefilledMeta}
      />

      <AportarModal 
         open={isAddValueOpen} 
         onOpenChange={setIsAddValueOpen} 
         meta={selectedMeta}
         onSuccess={fetchMetas}
      />

      <MetasFormConcluir 
         open={isConcludeOpen} 
         onOpenChange={setIsConcludeOpen} 
         meta={selectedMeta}
         onSuccess={() => {
            fetchMetas();
            setCelebration({ type: 'conclusao', metaName: selectedMeta?.titulo });
         }}
      />

      <MetaTimelineDrawer 
         open={isDrawerOpen} 
         onClose={() => setIsDrawerOpen(false)} 
         meta={selectedMeta} 
      />

      <ImportarMetasModal 
         open={isImportModalOpen}
         onOpenChange={setIsImportModalOpen}
         onSuccess={fetchMetas}
      />

      <AporteAutomaticoModal 
         open={isAporteModalOpen}
         onOpenChange={setIsAporteModalOpen}
         meta={selectedMeta}
      />
    </div>
  );
};

export default MetasObjetivos;
