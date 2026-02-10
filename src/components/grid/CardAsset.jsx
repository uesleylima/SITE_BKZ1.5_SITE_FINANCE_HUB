import React from 'react';
import { motion } from 'framer-motion';
import { Bookmark, ArrowUpRight, ShieldAlert, Target, Clock, Activity } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import BadgeScore from './BadgeScore';

export default function CardAsset({ asset, onClick, onWatchlistToggle, isWatched }) {
  const isPositive = asset.retorno_esperado > 0;
  
  return (
    <motion.div
      layoutId={`card-${asset.id}`}
      onClick={onClick}
      className="group relative bg-slate-800 rounded-xl border border-slate-700 overflow-hidden cursor-pointer hover:shadow-2xl hover:shadow-black/50 hover:border-blue-500/50 transition-all duration-300 hover:-translate-y-1"
    >
      {/* Top Border Indicator */}
      <div className={cn(
        "absolute top-0 left-0 right-0 h-1",
        asset.bkz_score >= 80 ? "bg-emerald-500" : asset.bkz_score >= 60 ? "bg-blue-500" : "bg-yellow-500"
      )} />

      <div className="p-5">
        {/* Header */}
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-lg bg-slate-900 flex items-center justify-center font-bold text-slate-300 text-sm border border-slate-700">
                {asset.ticker.substring(0, 2)}
             </div>
             <div>
                <h3 className="font-bold text-white text-lg leading-tight">{asset.ticker}</h3>
                <p className="text-xs text-slate-400 font-medium truncate max-w-[140px]">{asset.nome}</p>
             </div>
          </div>
          <BadgeScore score={asset.bkz_score} />
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
           <div className="bg-slate-900/50 p-2.5 rounded-lg border border-slate-700/50">
              <p className="text-[10px] text-slate-500 uppercase font-bold mb-0.5">Potencial</p>
              <p className="text-emerald-400 font-bold text-base">+{asset.retorno_esperado}%</p>
           </div>
           <div className="bg-slate-900/50 p-2.5 rounded-lg border border-slate-700/50">
              <p className="text-[10px] text-slate-500 uppercase font-bold mb-0.5">Risco</p>
              <p className="text-red-400 font-bold text-base">-{asset.risco_perda}%</p>
           </div>
        </div>

        {/* Info Row */}
        <div className="flex items-center justify-between text-xs text-slate-400 mb-4 px-1">
           <div className="flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-slate-500" />
              <span>Alvo: <span className="text-slate-200">R$ {asset.preco_alvo}</span></span>
           </div>
           <div className="flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-slate-500" />
              <span>Stop: <span className="text-slate-200">R$ {asset.stop_loss}</span></span>
           </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-1">
           {asset.tags && asset.tags.slice(0, 2).map((tag, i) => (
              <span key={i} className="text-[10px] px-2 py-0.5 bg-slate-700 text-slate-300 rounded-sm font-medium">
                 {tag}
              </span>
           ))}
           {asset.liquidez === 'ALTA' && (
              <span className="text-[10px] px-2 py-0.5 bg-blue-900/30 text-blue-400 border border-blue-900/50 rounded-sm font-medium">
                 Alta Liquidez
              </span>
           )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="bg-slate-900/80 p-3 flex justify-between items-center border-t border-slate-700/50 backdrop-blur-sm">
         <Button 
           size="sm" 
           variant="ghost" 
           className="h-8 w-8 p-0 text-slate-500 hover:text-white hover:bg-slate-800"
           onClick={(e) => { e.stopPropagation(); onWatchlistToggle(asset.id); }}
         >
            <Bookmark className={cn("w-4 h-4", isWatched && "fill-blue-500 text-blue-500")} />
         </Button>
         
         <div className="flex items-center text-xs font-bold text-blue-500 group-hover:text-blue-400 transition-colors">
            Ver Análise <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
         </div>
      </div>
    </motion.div>
  );
}