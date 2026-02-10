import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import SidebarItem from './SidebarItem';
import { cn } from '@/lib/utils';

const CollapsiblePhase = ({ 
  title, 
  items = [], 
  children, 
  icon: Icon, 
  defaultOpen = false, 
  onClick, 
  className,
  headerColor = "bg-transparent text-white", 
  isLightBackground = false 
}) => {
  // STRICTLY enforcing default state. No auto-open effect will override this.
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const location = useLocation();

  const isSectionActive = items && items.some(item => {
    if (!item.path) return false;
    
    const currentPath = location.pathname;
    const itemPath = item.path;

    if (itemPath === '/' || itemPath === '/dashboard') {
      return currentPath === itemPath;
    }
    
    if (itemPath.includes('?')) {
      const currentFull = currentPath + location.search;
      return currentFull === itemPath;
    }

    return currentPath.startsWith(itemPath);
  });

  // AUTO-OPEN LOGIC REMOVED
  // The useEffect that automatically opened the section based on isSectionActive has been removed
  // to satisfy the requirement: "Todos COLLAPSED por padrão - abrir apenas ao clicar".

  const activeHeaderStyle = isSectionActive 
    ? (isLightBackground ? "text-blue-700 font-bold" : "text-blue-400 font-bold") 
    : "";

  const isDarkText = headerColor.includes("text-slate-800") || headerColor.includes("text-gray-800") || headerColor.includes("text-black");
  
  const iconColorClass = isSectionActive 
    ? (isLightBackground ? "text-blue-600" : "text-blue-400") 
    : (isDarkText ? "text-slate-600" : "text-white");

  return (
    <div className={cn("mb-1", className)}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full flex items-center justify-between py-3 px-5 text-xs font-bold uppercase tracking-widest transition-all whitespace-nowrap",
          headerColor,
          activeHeaderStyle, 
          isOpen ? "brightness-95 shadow-sm" : "hover:brightness-95"
        )}
      >
        <div className="flex items-center gap-3 overflow-hidden">
           {Icon && <Icon className={cn("w-4 h-4 shrink-0 transition-colors", iconColorClass)} />}
           <span className="truncate drop-shadow-sm">{title}</span>
        </div>
        {isOpen ? 
          <ChevronDown className={cn("w-3 h-3 shrink-0 ml-2", iconColorClass)} /> : 
          <ChevronRight className={cn("w-3 h-3 shrink-0 ml-2", iconColorClass)} />
        }
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden pt-1"
          >
            {children}

            {items && items.length > 0 && items.map((item, idx) => (
              <SidebarItem 
                key={idx} 
                {...item} 
                level={1} 
                onClick={onClick}
                isLightBackground={isLightBackground} 
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CollapsiblePhase;