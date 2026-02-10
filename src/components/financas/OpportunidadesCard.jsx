
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ArrowRight, Lightbulb, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

export default function OpportunidadesCard({ 
  titulo, 
  descricao, 
  icone: Icone, 
  theme = 'emerald', // emerald, blue, purple, red, cyan
  itens = [], 
  onAcao 
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const themeStyles = {
    emerald: {
      border: 'hover:border-emerald-500/50',
      bg: 'hover:bg-emerald-500/5',
      shadow: 'hover:shadow-emerald-500/20',
      iconContainer: 'group-hover/card:bg-emerald-500/20 group-hover/card:border-emerald-500/30',
      iconColor: 'text-emerald-500',
      titleColor: 'group-hover/card:text-emerald-400',
      buttonHover: 'hover:bg-emerald-500/20 hover:text-emerald-200 hover:border-emerald-500/30',
      itemIcon: 'text-emerald-500',
      gradient: 'from-emerald-500/0 via-emerald-500/50 to-emerald-500/0'
    },
    blue: {
      border: 'hover:border-blue-500/50',
      bg: 'hover:bg-blue-500/5',
      shadow: 'hover:shadow-blue-500/20',
      iconContainer: 'group-hover/card:bg-blue-500/20 group-hover/card:border-blue-500/30',
      iconColor: 'text-blue-500',
      titleColor: 'group-hover/card:text-blue-400',
      buttonHover: 'hover:bg-blue-500/20 hover:text-blue-200 hover:border-blue-500/30',
      itemIcon: 'text-blue-500',
      gradient: 'from-blue-500/0 via-blue-500/50 to-blue-500/0'
    },
    purple: {
      border: 'hover:border-purple-500/50',
      bg: 'hover:bg-purple-500/5',
      shadow: 'hover:shadow-purple-500/20',
      iconContainer: 'group-hover/card:bg-purple-500/20 group-hover/card:border-purple-500/30',
      iconColor: 'text-purple-500',
      titleColor: 'group-hover/card:text-purple-400',
      buttonHover: 'hover:bg-purple-500/20 hover:text-purple-200 hover:border-purple-500/30',
      itemIcon: 'text-purple-500',
      gradient: 'from-purple-500/0 via-purple-500/50 to-purple-500/0'
    },
    red: {
      border: 'hover:border-red-500/50',
      bg: 'hover:bg-red-500/5',
      shadow: 'hover:shadow-red-500/20',
      iconContainer: 'group-hover/card:bg-red-500/20 group-hover/card:border-red-500/30',
      iconColor: 'text-red-500',
      titleColor: 'group-hover/card:text-red-400',
      buttonHover: 'hover:bg-red-500/20 hover:text-red-200 hover:border-red-500/30',
      itemIcon: 'text-red-500',
      gradient: 'from-red-500/0 via-red-500/50 to-red-500/0'
    },
    cyan: {
      border: 'hover:border-cyan-500/50',
      bg: 'hover:bg-cyan-500/5',
      shadow: 'hover:shadow-cyan-500/20',
      iconContainer: 'group-hover/card:bg-cyan-500/20 group-hover/card:border-cyan-500/30',
      iconColor: 'text-cyan-500',
      titleColor: 'group-hover/card:text-cyan-400',
      buttonHover: 'hover:bg-cyan-500/20 hover:text-cyan-200 hover:border-cyan-500/30',
      itemIcon: 'text-cyan-500',
      gradient: 'from-cyan-500/0 via-cyan-500/50 to-cyan-500/0'
    }
  };

  const currentTheme = themeStyles[theme] || themeStyles.emerald;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={cn(
          "relative overflow-hidden rounded-2xl bg-slate-900/50 backdrop-blur-sm border border-white/10 cursor-pointer transition-all duration-300 group/card ring-1 ring-white/5",
          "h-full flex flex-col",
          currentTheme.border,
          currentTheme.bg,
          currentTheme.shadow,
          isHovered ? "-translate-y-1" : ""
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => setShowModal(true)}
      >
        {/* Premium accent line */}
        <div className={cn(
          "absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r opacity-50 group-hover/card:opacity-100 transition-opacity",
          currentTheme.gradient
        )} />

        <div className="p-4 relative z-10 flex flex-col h-full">
          <div className="flex justify-between items-start mb-3">
            <div className={cn(
              "p-2.5 rounded-xl bg-white/5 border border-white/10 transition-all duration-300 text-slate-400 shadow-inner group-hover/card:rotate-[5deg]",
              currentTheme.iconContainer,
              currentTheme.iconColor
            )}>
              {Icone ? <Icone size={20} strokeWidth={1.5} /> : <Lightbulb size={20} strokeWidth={1.5} />}
            </div>
            <motion.div 
              className="text-slate-600 group-hover/card:text-white transition-colors"
            >
              <ArrowRight className="w-4 h-4 opacity-0 group-hover/card:opacity-100 -translate-x-2 group-hover/card:translate-x-0 transition-all duration-300" />
            </motion.div>
          </div>

          <h3 className={cn(
            "text-sm font-bold text-slate-200 mb-1.5 leading-tight transition-colors",
            currentTheme.titleColor
          )}>
            {titulo}
          </h3>
          
          <p className="text-slate-500 text-xs font-normal leading-relaxed mb-3 group-hover/card:text-slate-400 transition-colors line-clamp-3">
            {descricao}
          </p>
          
          <div className="mt-auto pt-3 border-t border-white/5 flex items-center gap-2">
             <div className={cn("w-1.5 h-1.5 rounded-full", currentTheme.iconColor.replace('text', 'bg'))} />
             <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">{itens.length} Oportunidades</span>
          </div>
        </div>
      </motion.div>

      {/* Expanded Modal */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-md bg-slate-900 border-white/10 text-white">
           <DialogHeader>
              <div className="flex items-center gap-3 mb-2">
                  <div className={cn("p-2 rounded-lg bg-white/5", currentTheme.iconColor)}>
                    {Icone ? <Icone size={24} /> : <Lightbulb size={24} />}
                  </div>
                  <DialogTitle className="text-xl font-bold">{titulo}</DialogTitle>
              </div>
              <DialogDescription className="text-slate-400">{descricao}</DialogDescription>
           </DialogHeader>

           <div className="space-y-3 py-4">
              {itens.map((item, idx) => {
                 const SubIcon = item.subIcon;
                 return (
                   <motion.div
                     key={idx}
                     initial={{ opacity: 0, x: -10 }}
                     animate={{ opacity: 1, x: 0 }}
                     transition={{ delay: idx * 0.1 }}
                     className="p-3 rounded-xl bg-slate-950/50 border border-white/5 hover:border-white/10 transition-colors flex items-center justify-between group/item"
                   >
                      <div className="flex items-center gap-3">
                         {SubIcon && <SubIcon className={cn("w-4 h-4", currentTheme.itemIcon)} />}
                         <span className="text-sm font-medium text-slate-300">{item.texto}</span>
                      </div>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className={cn("h-8 text-xs font-bold", currentTheme.buttonHover)}
                        onClick={() => {
                           setShowModal(false);
                           onAcao(item, titulo);
                        }}
                      >
                        {item.acao} <ArrowRight className="w-3 h-3 ml-1" />
                      </Button>
                   </motion.div>
                 );
              })}
           </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
