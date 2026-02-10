
import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { DollarSign } from 'lucide-react';

export default function PremiumInput({ 
  label, 
  value, 
  onChange, 
  icon: Icon, 
  prefix = "R$", 
  placeholder = "0,00", 
  themeColor = "slate", // slate, emerald, rose, blue
  impactPreview = null
}) {
  const [isFocused, setIsFocused] = useState(false);

  const themeClasses = {
    slate: "focus-within:border-slate-500/50 focus-within:shadow-slate-500/20 text-slate-400",
    emerald: "focus-within:border-emerald-500/50 focus-within:shadow-emerald-500/20 text-emerald-400",
    rose: "focus-within:border-rose-500/50 focus-within:shadow-rose-500/20 text-rose-400",
    blue: "focus-within:border-blue-500/50 focus-within:shadow-blue-500/20 text-blue-400"
  };

  const iconColor = {
    slate: "text-slate-500 group-hover:text-slate-300",
    emerald: "text-emerald-500 group-hover:text-emerald-300",
    rose: "text-rose-500 group-hover:text-rose-300",
    blue: "text-blue-500 group-hover:text-blue-300"
  };

  return (
    <div className="relative group w-full">
      <div 
        className={cn(
          "relative flex items-center bg-slate-950/50 border border-white/5 rounded-xl px-3 py-2 transition-all duration-300",
          themeClasses[themeColor],
          isFocused ? "shadow-lg scale-[1.01]" : "hover:border-white/10"
        )}
      >
        {/* Animated Connector Line */}
        <div className={cn(
            "absolute left-0 bottom-0 h-[2px] bg-gradient-to-r transition-all duration-300",
            themeColor === 'emerald' ? "from-emerald-500 to-transparent" : 
            themeColor === 'rose' ? "from-rose-500 to-transparent" :
            themeColor === 'blue' ? "from-blue-500 to-transparent" : "from-slate-500 to-transparent",
            isFocused ? "w-full opacity-100" : "w-0 opacity-0"
        )} />

        <div className={cn("mr-3 transition-colors duration-300", iconColor[themeColor])}>
          {Icon ? <Icon size={18} /> : <DollarSign size={18} />}
        </div>

        <div className="flex-1 relative">
          <label 
            className={cn(
              "absolute left-0 transition-all duration-200 pointer-events-none text-slate-500 font-medium",
              (isFocused || value) ? "-top-2 text-[9px] uppercase tracking-wider" : "top-1.5 text-xs"
            )}
          >
            {label}
          </label>
          <div className="flex items-center mt-2.5 h-6">
            <span className={cn("text-xs font-bold mr-1", themeClasses[themeColor].split(' ')[2])}>
                {prefix}
            </span>
            <input
              type="text"
              value={value}
              onChange={onChange}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder={!isFocused && !value ? "" : placeholder}
              className="w-full bg-transparent border-none outline-none text-sm font-bold text-white placeholder:text-slate-700"
            />
          </div>
        </div>

        {impactPreview && (
            <div className={cn(
                "absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold opacity-0 transition-opacity duration-300",
                themeColor === 'rose' ? "text-rose-500" : "text-emerald-500",
                (isFocused || value) ? "opacity-100" : "opacity-0"
            )}>
                {impactPreview}
            </div>
        )}
      </div>
    </div>
  );
}
