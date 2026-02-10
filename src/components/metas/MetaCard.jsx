
import React from 'react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pencil, Plus, CheckCircle, Trash2, MoreVertical, Target } from 'lucide-react';
import { metasUtils } from '@/utils/metasUtils';
import { cn } from '@/lib/utils';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';

const MetaCard = ({ meta, onEdit, onAddValue, onComplete, onDelete }) => {
  const progress = metasUtils.calculateProgress(meta.valor_atual, meta.valor_meta);
  const faltam = metasUtils.calculateFaltam(meta.valor_atual, meta.valor_meta);
  const isCompleted = meta.status === 'completed' || progress >= 100;
  const Icon = metasUtils.getIconComponent(meta.icone);
  
  // Design Logic based on category
  const getProgressColor = () => {
    if (isCompleted) return 'bg-emerald-500';
    switch (meta.categoria) {
      case 'Curto Prazo': return 'bg-emerald-500'; // Emerald for Curto
      case 'Médio Prazo': return 'bg-blue-500';    // Blue for Médio
      case 'Longo Prazo': return 'bg-purple-500';  // Purple for Longo
      default: return 'bg-slate-500';
    }
  };

  const getBadgeColor = () => {
    switch (meta.categoria) {
      case 'Curto Prazo': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Médio Prazo': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Longo Prazo': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  const progressBarColor = getProgressColor();
  const badgeClasses = getBadgeColor();

  return (
    <div className={cn(
      "relative group overflow-hidden rounded-2xl transition-all duration-300",
      "bg-gradient-to-br from-slate-800/40 to-slate-900/40 backdrop-blur-sm",
      "border border-slate-700/50 hover:border-slate-600/50 hover:shadow-xl hover:shadow-black/20 hover:scale-[1.02]",
      isCompleted && "border-emerald-500/30 bg-emerald-950/10"
    )}>
      <div className="p-5">
        {/* Header */}
        <div className="flex justify-between items-start mb-4">
           <div className="flex items-start gap-4">
              <div className={cn(
                "p-3 rounded-xl shadow-inner transition-transform group-hover:scale-105",
                isCompleted ? "bg-emerald-500/20 text-emerald-400" : "bg-slate-800/80 border border-slate-700 text-slate-400 group-hover:text-white group-hover:border-slate-600"
              )}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                 <h4 className={cn(
                   "font-bold text-base leading-tight mb-1.5 transition-colors", 
                   isCompleted ? "text-emerald-400" : "text-slate-200 group-hover:text-white"
                 )}>
                    {meta.titulo}
                 </h4>
                 <div className="flex items-center gap-2">
                    <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-md border uppercase tracking-wider", badgeClasses)}>
                       {meta.categoria}
                    </span>
                 </div>
              </div>
           </div>

           <DropdownMenu>
              <DropdownMenuTrigger asChild>
                 <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-white hover:bg-slate-700/50 rounded-lg">
                    <MoreVertical className="w-4 h-4" />
                 </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-slate-900 border-slate-800 text-slate-300">
                 <DropdownMenuItem onClick={() => onEdit(meta)} className="focus:bg-slate-800 focus:text-white cursor-pointer">
                    <Pencil className="w-4 h-4 mr-2" /> Editar Meta
                 </DropdownMenuItem>
                 {!isCompleted && (
                    <DropdownMenuItem onClick={() => onComplete(meta)} className="focus:bg-slate-800 focus:text-white cursor-pointer">
                       <CheckCircle className="w-4 h-4 mr-2 text-emerald-500" /> Marcar como Concluída
                    </DropdownMenuItem>
                 )}
                 <DropdownMenuSeparator className="bg-slate-800" />
                 <DropdownMenuItem className="text-red-400 focus:text-red-300 focus:bg-red-950/30 cursor-pointer" onClick={() => onDelete(meta.id)}>
                    <Trash2 className="w-4 h-4 mr-2" /> Excluir Meta
                 </DropdownMenuItem>
              </DropdownMenuContent>
           </DropdownMenu>
        </div>

        {/* Values & Progress */}
        <div className="space-y-4">
           <div className="flex items-end justify-between">
              <div>
                 <p className="text-xs text-slate-500 font-medium mb-1 uppercase tracking-wide">Acumulado</p>
                 <p className="text-xl font-bold text-white tracking-tight">
                    {metasUtils.formatCurrency(meta.valor_atual)}
                 </p>
              </div>
              <div className="text-right">
                 <p className="text-xs font-bold text-slate-400 mb-1">Meta</p>
                 <p className="text-sm font-medium text-slate-500">
                    {metasUtils.formatCurrency(meta.valor_meta)}
                 </p>
              </div>
           </div>

           <div className="relative">
             <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1">
               <span>0%</span>
               <span className={cn(isCompleted ? "text-emerald-500" : "text-white")}>{progress.toFixed(0)}%</span>
             </div>
             <div className="relative h-2 w-full bg-slate-950 rounded-full overflow-hidden shadow-inner border border-slate-800/50">
                <div 
                   className={cn("h-full rounded-full transition-all duration-1000 relative overflow-hidden", progressBarColor)} 
                   style={{ width: `${progress}%` }}
                >
                  <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite]" style={{ backgroundImage: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0) 100%)', transform: 'skewX(-20deg)' }}></div>
                </div>
             </div>
           </div>

           {!isCompleted ? (
              <div className="bg-slate-950/30 rounded-lg p-2.5 flex justify-between items-center border border-slate-800/50">
                 <span className="text-xs text-slate-500 font-medium">Faltam:</span>
                 <span className="text-xs font-bold text-slate-300">
                    {metasUtils.formatCurrency(faltam)}
                 </span>
              </div>
           ) : (
              <div className="bg-emerald-950/20 rounded-lg p-2.5 flex justify-center items-center border border-emerald-500/20">
                 <span className="text-xs font-bold text-emerald-400 flex items-center shadow-emerald-500/10 drop-shadow-sm">
                    <CheckCircle className="w-3.5 h-3.5 mr-1.5" /> Meta Conquistada!
                 </span>
              </div>
           )}
        </div>
      </div>

      {!isCompleted && (
        <div className="p-0 border-t border-slate-700/30 bg-slate-800/20">
           <Button 
              onClick={() => onAddValue(meta)}
              variant="ghost" 
              className="w-full h-11 rounded-none hover:bg-emerald-500/10 hover:text-emerald-400 text-slate-400 font-medium transition-all duration-300 group-hover:text-slate-200"
           >
              <Plus className="w-4 h-4 mr-2" /> Aportar
           </Button>
        </div>
      )}
    </div>
  );
};

export default MetaCard;
