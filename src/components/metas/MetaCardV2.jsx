
import React, { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Pencil, Plus, CheckCircle, Trash2, MoreVertical, Eye,
  Target, Trophy, Car, Home, Plane, Rocket, Gem, Heart, Briefcase, GraduationCap, Brain, Lightbulb,
  Shield, PiggyBank, Smile
} from 'lucide-react';
import { metasUtils } from '@/utils/metasUtils';
import { cn } from '@/lib/utils';
import { formatCurrency, formatPercentage } from '@/utils/formatters';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import { motion } from 'framer-motion';

const ICON_MAP = {
  'Target': Target,
  'Trophy': Trophy,
  'Car': Car,
  'Home': Home,
  'Plane': Plane,
  'Rocket': Rocket,
  'Gem': Gem,
  'Diamond': Gem, 
  'Heart': Heart,
  'Briefcase': Briefcase,
  'GraduationCap': GraduationCap,
  'Brain': Brain,
  'Lightbulb': Lightbulb,
  'Piggy': PiggyBank,
  'Shield': Shield,
  'Mic': Target,
};

const META_TYPES = {
  EMOCIONAL: {
    color: 'orange',
    gradient: 'from-orange-500 to-amber-500',
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/20',
    text: 'text-orange-400',
    icon: Smile,
    glow: 'shadow-orange-500/10 hover:shadow-orange-500/20',
    button: 'hover:bg-orange-500/10 hover:text-orange-300'
  },
  ESTRATEGICA: {
    color: 'cyan',
    gradient: 'from-cyan-500 to-blue-500',
    bg: 'bg-cyan-500/10',
    border: 'border-cyan-500/20',
    text: 'text-cyan-400',
    icon: Brain,
    glow: 'shadow-cyan-500/10 hover:shadow-cyan-500/20',
    button: 'hover:bg-cyan-500/10 hover:text-cyan-300'
  },
  PATRIMONIAL: {
    color: 'emerald',
    gradient: 'from-emerald-500 to-teal-500',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
    text: 'text-emerald-400',
    icon: Gem,
    glow: 'shadow-emerald-500/10 hover:shadow-emerald-500/20',
    button: 'hover:bg-emerald-500/10 hover:text-emerald-300'
  }
};

const detectMetaType = (title = '') => {
  const t = title.toLowerCase();
  
  const emocionalKeys = ['viagem', 'sonho', 'casamento', 'festa', 'lazer', 'hobby', 'presente', 'doação', 'ajuda', 'família', 'filhos'];
  const estrategicaKeys = ['reserva', 'emergencia', 'aposentadoria', 'liberdade', 'renda', 'estudo', 'curso', 'mba', 'ingles', 'faculdade', 'pos', 'mestrado', 'doutorado'];
  const patrimonialKeys = ['casa', 'carro', 'apartamento', 'imovel', 'terreno', 'reforma', 'moto', 'iphone', 'macbook', 'computador', 'celular', 'patrimonio', 'milhão', 'milhao'];

  if (emocionalKeys.some(k => t.includes(k))) return 'EMOCIONAL';
  if (estrategicaKeys.some(k => t.includes(k))) return 'ESTRATEGICA';
  if (patrimonialKeys.some(k => t.includes(k))) return 'PATRIMONIAL';
  
  return 'PATRIMONIAL'; // Default fallback
};

const MetaCardV2 = React.memo(({ meta, onEdit, onAddValue, onComplete, onDelete, onClick, onZenMode }) => {
  const progress = metasUtils.calculateProgress(meta.valor_atual, meta.valor_meta);
  const faltam = metasUtils.calculateFaltam(meta.valor_atual, meta.valor_meta);
  const isCompleted = meta.status === 'completed' || progress >= 100;
  
  const IconComponent = ICON_MAP[meta.icone] || Target;
  
  // Determine Type and Style
  const metaType = detectMetaType(meta.titulo);
  const style = META_TYPES[metaType];

  const handleZenModeClick = (e) => {
    e.stopPropagation();
    if (onZenMode) onZenMode(meta);
  };

  return (
    <article 
      onClick={onClick}
      className={cn(
        "relative group overflow-hidden rounded-2xl transition-all duration-300 cursor-pointer",
        "bg-slate-900/80 backdrop-blur-md border",
        isCompleted 
          ? "border-emerald-500/30 bg-emerald-950/10 shadow-emerald-900/20" 
          : `border-slate-800 hover:border-${style.color}-500/30 hover:-translate-y-1 hover:shadow-xl`,
        !isCompleted && style.glow
      )}
      aria-label={`Cartão da meta ${meta.titulo}`}
      role="region"
    >
      {/* Top Type Indicator Line */}
      <div className={cn("absolute top-0 left-0 right-0 h-1 bg-gradient-to-r opacity-50 group-hover:opacity-100 transition-opacity", style.gradient)} />

      <div className="p-5 pb-20">
        {/* Header */}
        <header className="flex justify-between items-start mb-5">
           <div className="flex items-start gap-4">
              <div 
                className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-105 group-hover:rotate-3 border-2",
                  isCompleted 
                    ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-400" 
                    : cn("bg-slate-900 border-slate-800", style.text, `group-hover:${style.border}`)
                )}
                aria-hidden="true"
              >
                <IconComponent className="w-6 h-6" />
              </div>
              <div className="pt-0.5 min-w-0">
                 <h4 className="font-bold text-lg text-slate-200 group-hover:text-white transition-colors leading-tight mb-1 truncate pr-2" title={meta.titulo}>
                    {meta.titulo}
                 </h4>
                 <div className="flex items-center gap-2">
                   <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-md border uppercase tracking-wider", style.bg, style.text, style.border)}>
                      {metaType}
                   </span>
                   {meta.categoria && (
                     <span className="text-[10px] text-slate-500 border border-slate-800 px-1.5 py-0.5 rounded-md hidden sm:inline-block">
                       {meta.categoria}
                     </span>
                   )}
                 </div>
              </div>
           </div>

           <div onClick={(e) => e.stopPropagation()}>
             <DropdownMenu>
                <DropdownMenuTrigger asChild>
                   <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-white hover:bg-slate-700/50 rounded-lg" aria-label="Opções da meta" aria-haspopup="true">
                      <MoreVertical className="w-4 h-4" />
                   </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-slate-900 border-slate-800 text-slate-300 shadow-xl z-50">
                   <DropdownMenuItem onClick={() => onEdit(meta)} className="focus:bg-slate-800 focus:text-white cursor-pointer">
                      <Pencil className="w-4 h-4 mr-2" /> Editar Meta
                   </DropdownMenuItem>
                   {!isCompleted && (
                      <DropdownMenuItem onClick={() => onComplete(meta)} className="focus:bg-slate-800 focus:text-white cursor-pointer">
                         <CheckCircle className="w-4 h-4 mr-2 text-emerald-500" /> Marcar Concluída
                      </DropdownMenuItem>
                   )}
                   <DropdownMenuSeparator className="bg-slate-800" />
                   <DropdownMenuItem className="text-red-400 focus:text-red-300 focus:bg-red-950/30 cursor-pointer" onClick={() => onDelete(meta.id)}>
                      <Trash2 className="w-4 h-4 mr-2" /> Excluir Meta
                   </DropdownMenuItem>
                </DropdownMenuContent>
             </DropdownMenu>
           </div>
        </header>

        {/* Values */}
        <section className="space-y-4" aria-label="Progresso Financeiro">
           <div className="flex items-end justify-between">
              <div>
                 <p className="text-xs text-slate-500 font-medium mb-1 uppercase tracking-wide">Acumulado</p>
                 <span className={cn("text-2xl font-bold tracking-tight block transition-colors", isCompleted ? "text-emerald-400" : "text-white")}>
                    {formatCurrency(meta.valor_atual)}
                 </span>
              </div>
              <div className="text-right">
                 <p className="text-xs font-bold text-slate-500 mb-1">Meta</p>
                 <span className="text-sm font-medium text-slate-400 block">
                    {formatCurrency(meta.valor_meta)}
                 </span>
              </div>
           </div>

           {/* Progress Bar */}
           <div 
             className="relative pt-2" 
             role="progressbar" 
             aria-valuenow={progress} 
             aria-valuemin="0" 
             aria-valuemax="100"
             aria-label={`Progresso de ${progress.toFixed(0)}%`}
           >
             <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1.5">
               <span>Progresso</span>
               <span className={cn(isCompleted ? "text-emerald-500" : style.text)}>{formatPercentage(progress)}</span>
             </div>
             <div className="relative h-2.5 w-full bg-slate-950 rounded-full overflow-hidden shadow-inner border border-slate-800/50">
                <motion.div 
                   initial={{ width: 0 }}
                   animate={{ width: `${Math.min(progress, 100)}%` }}
                   transition={{ duration: 1, ease: "easeOut" }}
                   className={cn("h-full rounded-full relative overflow-hidden bg-gradient-to-r", isCompleted ? "from-emerald-600 to-emerald-400" : style.gradient)} 
                >
                  <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite]" 
                       style={{ backgroundImage: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)', transform: 'skewX(-20deg)' }} />
                </motion.div>
             </div>
           </div>

           {!isCompleted ? (
              <div className="bg-slate-950/30 rounded-lg p-3 flex justify-between items-center border border-slate-800/50">
                 <div className="flex items-center gap-2">
                    <Target className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                    <span className="text-xs text-slate-500 font-medium">Faltam</span>
                 </div>
                 <span className="text-sm font-bold text-slate-300">
                    {formatCurrency(faltam)}
                 </span>
              </div>
           ) : (
              <div className="bg-emerald-950/20 rounded-lg p-3 flex justify-center items-center border border-emerald-500/20" role="status">
                 <span className="text-sm font-bold text-emerald-400 flex items-center shadow-emerald-500/10 drop-shadow-sm">
                    <CheckCircle className="w-4 h-4 mr-2" /> Meta Conquistada!
                 </span>
              </div>
           )}
        </section>
      </div>

      {/* Action Buttons at Bottom */}
      <footer className="absolute bottom-0 left-0 right-0 p-0" onClick={(e) => e.stopPropagation()}>
         <div className="flex divide-x divide-slate-800 border-t border-slate-800 bg-slate-900/50 backdrop-blur-md">
            <Button
               onClick={handleZenModeClick}
               variant="ghost"
               className="flex-1 h-12 rounded-none text-slate-400 hover:text-white hover:bg-slate-800/80 transition-all group/zen"
               aria-label="Ativar Modo Zen"
            >
               <Eye className="w-4 h-4 mr-2 group-hover/zen:text-purple-400" />
               Modo Zen
            </Button>

            {!isCompleted && (
               <Button 
                  onClick={() => onAddValue(meta)}
                  variant="ghost" 
                  className={cn(
                     "flex-1 h-12 rounded-none text-slate-300 font-medium transition-all duration-300",
                     "hover:bg-slate-800 hover:text-white active:bg-slate-900",
                     style.button
                  )}
                  aria-label="Realizar Aporte"
               >
                  <div className={cn(
                     "flex items-center justify-center w-5 h-5 rounded-full mr-2 transition-colors",
                     isCompleted ? "bg-emerald-500" : `bg-${style.color}-500`,
                     "text-white"
                  )} aria-hidden="true">
                      <Plus className="w-3 h-3" />
                  </div>
                  Aportar
               </Button>
            )}
         </div>
      </footer>
    </article>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.meta.id === nextProps.meta.id &&
    prevProps.meta.valor_atual === nextProps.meta.valor_atual &&
    prevProps.meta.valor_meta === nextProps.meta.valor_meta &&
    prevProps.meta.prazo_meses === nextProps.meta.prazo_meses &&
    prevProps.meta.titulo === nextProps.meta.titulo &&
    prevProps.meta.status === nextProps.meta.status &&
    prevProps.meta.icone === nextProps.meta.icone
  );
});

export default MetaCardV2;
