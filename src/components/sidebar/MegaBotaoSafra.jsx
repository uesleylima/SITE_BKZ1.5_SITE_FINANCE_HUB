import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Star, ChevronRight, Crown } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function MegaBotaoSafra() {
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = location.pathname === '/cliente-bkz-safra';

  return (
    <button
      onClick={() => navigate('/cliente-bkz-safra')}
      className={cn(
        "group relative w-full mt-4 mb-6 flex flex-col overflow-hidden",
        "rounded-lg border transition-all duration-300 ease-out",
        "bg-[#0B2859]", // Safra Deep Blue Base
        isActive 
          ? "border-[#C5A059] shadow-[0_4px_20px_rgba(11,40,89,0.25)] ring-1 ring-[#C5A059]/20" 
          : "border-[#C5A059]/30 hover:border-[#C5A059] hover:shadow-[0_8px_16px_rgba(11,40,89,0.15)] hover:-translate-y-[1px]"
      )}
    >
      {/* Background Effects - Subtle and Premium */}
      <div className="absolute inset-0">
        {/* Subtle gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/[0.03] to-transparent pointer-events-none" />
        
        {/* Hover highlight effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#C5A059]/0 via-[#C5A059]/5 to-[#C5A059]/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 ease-in-out -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%]" style={{ transitionDuration: '1.5s' }} />
      </div>

      <div className="relative z-10 flex w-full items-center justify-between p-4">
        <div className="flex items-center gap-3.5">
          {/* Icon Container - Minimalist Gold Box */}
          <div className={cn(
            "flex h-10 w-10 items-center justify-center rounded-md border transition-all duration-300 shadow-sm",
            isActive
              ? "bg-[#C5A059] border-[#C5A059] text-[#0B2859]"
              : "bg-[#0f2d5e] border-[#C5A059]/30 text-[#C5A059] group-hover:bg-[#C5A059] group-hover:border-[#C5A059] group-hover:text-[#0B2859]"
          )}>
            {/* Using Crown or Star - Keeping Star for continuity but cleaner */}
            <Star className="h-5 w-5 fill-current" />
          </div>

          {/* Typography - Clean Corporate */}
          <div className="flex flex-col items-start gap-0.5">
            <span className={cn(
              "text-[9px] font-semibold uppercase tracking-[0.2em] leading-tight transition-colors",
              isActive ? "text-[#C5A059]" : "text-[#94a3b8] group-hover:text-[#C5A059]/90"
            )}>
              Área Exclusiva
            </span>
            <div className="flex items-baseline gap-1">
              <span className="font-sans text-sm font-bold text-white tracking-tight">
                BKZ
              </span>
              <span className="font-serif text-sm text-[#C5A059] italic font-medium">
                |
              </span>
              <span className="font-serif text-sm font-bold text-white tracking-wide">
                SAFRA
              </span>
            </div>
          </div>
        </div>

        {/* Elegant Chevron */}
        <ChevronRight className={cn(
          "h-4 w-4 transition-all duration-300",
          isActive 
            ? "text-[#C5A059] opacity-100" 
            : "text-[#C5A059]/40 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:text-[#C5A059]"
        )} />
      </div>
    </button>
  );
}