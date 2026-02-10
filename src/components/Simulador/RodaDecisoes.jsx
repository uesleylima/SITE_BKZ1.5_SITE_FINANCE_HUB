
import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Car, Banknote, Shield, Umbrella, Plane, MoreHorizontal, GraduationCap, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

const iconsMap = {
  Home: Home,
  Car: Car,
  Banknote: Banknote,
  Umbrella: Umbrella,
  GraduationCap: GraduationCap,
  Plane: Plane,
  Shield: Shield,
  RefreshCw: RefreshCw,
  MoreHorizontal: MoreHorizontal
};

const colorMap = {
  blue: 'text-blue-500 bg-blue-500/20 ring-blue-500/30',
  indigo: 'text-indigo-500 bg-indigo-500/20 ring-indigo-500/30',
  red: 'text-red-500 bg-red-500/20 ring-red-500/30',
  green: 'text-green-500 bg-green-500/20 ring-green-500/30',
  purple: 'text-purple-500 bg-purple-500/20 ring-purple-500/30',
  orange: 'text-orange-500 bg-orange-500/20 ring-orange-500/30',
};

export default function RodaDecisoes({ categories = [], selectedCategory, onSelectCategory }) {
  const radius = 140; 
  const centerX = 180;
  const centerY = 180;
  const tooltipRef = useRef(null);

  const showTooltip = (event, categoryName) => {
    if (tooltipRef.current) {
      const textSpan = tooltipRef.current.querySelector('.tooltip-text');
      if (textSpan) textSpan.textContent = categoryName;
      tooltipRef.current.classList.add('visible');
    }
  };

  const hideTooltip = () => {
    if (tooltipRef.current) {
      tooltipRef.current.classList.remove('visible');
    }
  };

  if (categories.length === 0) {
     // Loading skeleton or fallback
     return (
        <div className="w-[360px] h-[360px] mx-auto flex items-center justify-center rounded-full border border-white/5 bg-white/5 animate-pulse">
           <div className="w-40 h-40 rounded-full bg-slate-800" />
        </div>
     );
  }

  return (
    <div className="relative w-[360px] h-[360px] mx-auto hidden md:block select-none">
      
      {/* Tooltip */}
      <div ref={tooltipRef} className="roda-tooltip">
        <span className="tooltip-text"></span>
      </div>

      {/* Central Hub */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full bg-gradient-to-br from-slate-900 to-slate-800 backdrop-blur-md border border-white/20 shadow-2xl flex flex-col items-center justify-center text-center z-10 p-6 transition-all duration-500">
        <AnimatePresence mode='wait'>
          <motion.div
            key={selectedCategory?.id || 'none'}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex flex-col items-center"
          >
            {selectedCategory ? (
              <>
                <div className={`mb-3 p-3 rounded-full ${colorMap[selectedCategory.color]?.split(' ')[1] || 'bg-slate-700'}`}>
                   {React.createElement(iconsMap[selectedCategory.icon] || MoreHorizontal, { 
                      className: `w-8 h-8 ${colorMap[selectedCategory.color]?.split(' ')[0] || 'text-white'}` 
                   })}
                </div>
                <h3 className="text-lg font-bold text-white leading-tight">{selectedCategory.name}</h3>
                <span className="text-xs text-slate-400 mt-1 line-clamp-2 px-2">{selectedCategory.description}</span>
              </>
            ) : (
               <span className="text-sm text-gray-300 font-medium">Selecione uma área</span>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Orbit Rings */}
      <div className="absolute inset-0 rounded-full border border-white/5 animate-[spin_60s_linear_infinite]" />
      <div className="absolute inset-8 rounded-full border border-dashed border-white/10" />

      {/* Categories Buttons */}
      {categories.map((cat, index) => {
        const Icon = iconsMap[cat.icon] || MoreHorizontal;
        const total = categories.length;
        const angle = (index * (360 / total)) * (Math.PI / 180) - (Math.PI / 2); 
        const x = centerX + radius * Math.cos(angle);
        const y = centerY + radius * Math.sin(angle);
        const isSelected = selectedCategory?.id === cat.id;
        
        // Colors
        const activeClass = colorMap[cat.color] || 'text-white bg-slate-700 ring-white/20';
        const inactiveClass = 'bg-slate-800/80 text-slate-400 hover:bg-slate-700 hover:text-white border border-white/10';

        return (
          <motion.button
            key={cat.id}
            className={cn(
               "absolute w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg z-20 roda-segmento group",
               isSelected ? `scale-110 ring-4 ${activeClass} border-transparent` : `${inactiveClass} scale-100`
            )}
            style={{ 
              left: x - 32, 
              top: y - 32 
            }}
            data-category-name={cat.name}
            onClick={() => onSelectCategory(cat)}
            onMouseEnter={(e) => showTooltip(e, cat.name)}
            onMouseLeave={hideTooltip}
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.95 }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: isSelected ? 1.15 : 1 }}
            transition={{ delay: index * 0.05 }}
          >
            <div className={cn(
               "roda-icon flex items-center justify-center w-[60px] h-[60px] rounded-full border-2 transition-all duration-300",
               isSelected ? "bg-blue-500/20 border-blue-500/60 shadow-[0_0_20px_rgba(63,140,255,0.3)]" : "bg-blue-500/10 border-blue-500/30 group-hover:bg-blue-500/20 group-hover:border-blue-500/60 group-hover:shadow-[0_0_20px_rgba(63,140,255,0.3)]"
            )}>
              <Icon className="w-7 h-7" />
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
