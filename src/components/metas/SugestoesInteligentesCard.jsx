
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Lightbulb, Sparkles, X, ChevronDown, ChevronUp, Plus, 
  ArrowRight, Info, CheckCircle2, AlertTriangle, AlertCircle, Target
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { MetasSuggestionsEngine, PRIORITY_LEVELS } from '@/services/MetasSuggestionsEngine';
import { formatCurrency } from '@/utils/formatters';

const SugestoesInteligentesCard = ({ userData, onCreateMeta, onIgnoreSuggestion, ignoredSuggestions = [] }) => {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [activeFilter, setActiveFilter] = useState('ALL');

  useEffect(() => {
    if (userData) {
      setLoading(true);
      // Simulate slight delay for "AI" feeling
      setTimeout(() => {
        const engine = new MetasSuggestionsEngine(userData);
        const generated = engine.generateSuggestions();
        setSuggestions(generated);
        setLoading(false);
      }, 800);
    }
  }, [userData]);

  const visibleSuggestions = suggestions.filter(s => !ignoredSuggestions.includes(s.id));
  
  const filteredSuggestions = activeFilter === 'ALL' 
    ? visibleSuggestions 
    : visibleSuggestions.filter(s => s.priority.id === activeFilter);

  const counts = {
    ALL: visibleSuggestions.length,
    critical: visibleSuggestions.filter(s => s.priority.id === 'critical').length,
    urgent: visibleSuggestions.filter(s => s.priority.id === 'urgent').length,
    recommended: visibleSuggestions.filter(s => s.priority.id === 'recommended').length,
    opportunity: visibleSuggestions.filter(s => s.priority.id === 'opportunity').length,
  };

  const handleCreate = (suggestion) => {
    onCreateMeta({
      titulo: suggestion.title,
      descricao: suggestion.whyThis,
      valor_meta: suggestion.suggestedValue,
      prazo_meses: suggestion.suggestedPrazo,
      icone: suggestion.icon?.name || 'Target', // Assuming icon component or string
      sugestaoId: suggestion.id,
      categoria: suggestion.priority.id === 'critical' ? 'Curto Prazo' : 'Médio Prazo' // Simple mapping
    });
  };

  if (loading) {
    return (
      <div className="w-full h-48 rounded-3xl bg-slate-900/50 border border-slate-800 flex flex-col items-center justify-center gap-3 animate-pulse">
        <div className="p-3 rounded-full bg-emerald-500/10 border border-emerald-500/20">
           <Sparkles className="w-6 h-6 text-emerald-400 animate-spin-slow" />
        </div>
        <p className="text-sm text-slate-400 font-medium">Analisando seu perfil financeiro...</p>
      </div>
    );
  }

  if (visibleSuggestions.length === 0) {
    return null; // Don't show if empty or all ignored
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-indigo-500/30 bg-gradient-to-br from-slate-900/90 via-slate-900/90 to-indigo-950/30 backdrop-blur-xl overflow-hidden shadow-2xl relative group"
    >
      {/* Decorative background elements */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-indigo-500/20 transition-all duration-1000" />
      <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 relative z-10">
          <div className="flex items-center gap-3">
             <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg shadow-indigo-500/20">
               <Lightbulb className="w-5 h-5 text-white fill-white/20" />
             </div>
             <div>
               <h3 className="text-xl font-bold text-white flex items-center gap-2">
                 Sugestões Inteligentes
                 <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-[10px] text-indigo-300 font-bold uppercase tracking-wider">
                   AI Powered
                 </span>
               </h3>
               <p className="text-sm text-slate-400">Metas recomendadas baseadas no seu momento de vida</p>
             </div>
          </div>
          
          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'ALL', label: 'Todas', color: 'bg-slate-800' },
              { id: 'critical', label: 'Críticas', color: 'bg-red-500/20 text-red-300 border-red-500/30' },
              { id: 'urgent', label: 'Urgentes', color: 'bg-orange-500/20 text-orange-300 border-orange-500/30' },
              { id: 'recommended', label: 'Recomendadas', color: 'bg-blue-500/20 text-blue-300 border-blue-500/30' }
            ].map(filter => (
               counts[filter.id] > 0 && (
                 <button
                   key={filter.id}
                   onClick={() => setActiveFilter(filter.id)}
                   className={cn(
                     "px-3 py-1.5 rounded-lg text-xs font-medium border transition-all flex items-center gap-1.5",
                     activeFilter === filter.id 
                       ? "bg-white text-slate-900 border-white shadow-lg scale-105" 
                       : cn("hover:opacity-80 border-transparent", filter.color || "bg-slate-800/50 text-slate-400 border-slate-700")
                   )}
                 >
                   {filter.label}
                   <span className={cn(
                     "w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold",
                     activeFilter === filter.id ? "bg-slate-900 text-white" : "bg-black/20"
                   )}>{counts[filter.id]}</span>
                 </button>
               )
            ))}
          </div>
        </div>

        <div className="space-y-3 relative z-10">
          <AnimatePresence mode="popLayout">
            {filteredSuggestions.map((suggestion) => {
               const Icon = suggestion.icon || Target;
               const isExpanded = expandedId === suggestion.id;
               
               return (
                 <motion.div
                   key={suggestion.id}
                   layout
                   initial={{ opacity: 0, scale: 0.95 }}
                   animate={{ opacity: 1, scale: 1 }}
                   exit={{ opacity: 0, scale: 0.95 }}
                   className={cn(
                     "rounded-2xl border transition-all duration-300 overflow-hidden",
                     isExpanded 
                       ? "bg-slate-800/80 border-indigo-500/50 shadow-xl ring-1 ring-indigo-500/20" 
                       : "bg-slate-900/40 border-slate-800/50 hover:bg-slate-800/60 hover:border-slate-700"
                   )}
                 >
                   {/* Card Header (Always Visible) */}
                   <div 
                      className="p-4 flex items-center gap-4 cursor-pointer"
                      onClick={() => setExpandedId(isExpanded ? null : suggestion.id)}
                   >
                      <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border transition-colors",
                        isExpanded 
                          ? `bg-${suggestion.priority.color}-500/20 border-${suggestion.priority.color}-500/30 text-${suggestion.priority.color}-400`
                          : "bg-slate-900 border-slate-800 text-slate-400 group-hover:text-slate-200"
                      )}>
                         <Icon className="w-6 h-6" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                         <div className="flex items-center gap-2 mb-1">
                            <Badge variant="outline" className={cn(
                               "text-[10px] uppercase font-bold tracking-wider px-1.5 py-0 h-5 border",
                               suggestion.priority.id === 'critical' ? "bg-red-500/10 text-red-400 border-red-500/20" :
                               suggestion.priority.id === 'urgent' ? "bg-orange-500/10 text-orange-400 border-orange-500/20" :
                               suggestion.priority.id === 'recommended' ? "bg-blue-500/10 text-blue-400 border-blue-500/20" :
                               "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            )}>
                               {suggestion.priority.label}
                            </Badge>
                            <span className="text-xs text-slate-500 flex items-center gap-1 truncate">
                               • {suggestion.relatedModule}
                            </span>
                         </div>
                         <h4 className="font-bold text-slate-200 leading-tight truncate">{suggestion.title}</h4>
                         {!isExpanded && (
                           <p className="text-sm text-slate-500 truncate mt-0.5">{suggestion.description}</p>
                         )}
                      </div>

                      <div className="flex items-center gap-3">
                         {!isExpanded && (
                            <div className="hidden sm:flex flex-col items-end">
                               <span className="text-xs text-slate-500 font-medium uppercase">Sugerido</span>
                               <span className="text-sm font-bold text-emerald-400">{formatCurrency(suggestion.suggestedValue)}</span>
                            </div>
                         )}
                         <Button variant="ghost" size="icon" className="text-slate-500 hover:text-white rounded-full">
                            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                         </Button>
                      </div>
                   </div>

                   {/* Expanded Content */}
                   <AnimatePresence>
                     {isExpanded && (
                       <motion.div
                         initial={{ height: 0, opacity: 0 }}
                         animate={{ height: 'auto', opacity: 1 }}
                         exit={{ height: 0, opacity: 0 }}
                         className="overflow-hidden"
                       >
                         <div className="px-4 pb-4 pt-0 sm:px-6 sm:pb-6 border-t border-slate-700/50 mt-2 bg-slate-900/30">
                            
                            <div className="grid sm:grid-cols-2 gap-6 py-4">
                               <div className="space-y-4">
                                  <div>
                                     <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                                       <Info className="w-3 h-3" /> Por que esta sugestão?
                                     </h5>
                                     <p className="text-sm text-slate-300 leading-relaxed border-l-2 border-indigo-500/50 pl-3">
                                        {suggestion.whyThis}
                                     </p>
                                  </div>
                                  <div>
                                     <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Contexto Analisado</h5>
                                     <p className="text-xs text-slate-400 bg-slate-950/50 p-2 rounded-lg border border-slate-800">
                                        "{suggestion.context}"
                                     </p>
                                  </div>
                               </div>

                               <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-3">
                                     <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                                        <p className="text-xs text-slate-500 mb-1">Valor Sugerido</p>
                                        <p className="text-lg font-bold text-emerald-400">{formatCurrency(suggestion.suggestedValue)}</p>
                                     </div>
                                     <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                                        <p className="text-xs text-slate-500 mb-1">Prazo Estimado</p>
                                        <p className="text-lg font-bold text-blue-400">{suggestion.suggestedPrazo} meses</p>
                                     </div>
                                  </div>
                                  <div>
                                     <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Tags</h5>
                                     <div className="flex flex-wrap gap-2">
                                        {suggestion.tags.map(tag => (
                                           <span key={tag} className="text-[10px] px-2 py-1 rounded-md bg-slate-800 text-slate-400 border border-slate-700">
                                              #{tag}
                                           </span>
                                        ))}
                                     </div>
                                  </div>
                               </div>
                            </div>

                            <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-700/50">
                               <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => onIgnoreSuggestion(suggestion.id)}
                                  className="text-slate-500 hover:text-red-400 hover:bg-red-950/20"
                               >
                                  <X className="w-4 h-4 mr-2" />
                                  Ignorar Sugestão
                               </Button>
                               <Button 
                                  onClick={() => handleCreate(suggestion)}
                                  className="bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/20 group/btn"
                               >
                                  <Plus className="w-4 h-4 mr-2 group-hover/btn:rotate-90 transition-transform" />
                                  {suggestion.actionText || 'Criar Meta Agora'}
                               </Button>
                            </div>
                         </div>
                       </motion.div>
                     )}
                   </AnimatePresence>
                 </motion.div>
               );
            })}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};

export default SugestoesInteligentesCard;
