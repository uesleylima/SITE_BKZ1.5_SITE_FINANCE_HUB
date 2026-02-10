import React, { useState } from 'react';
import { ChevronRight, ChevronDown } from 'lucide-react';

export default function MegaButtonCollapsible({
  title,
  icon: Icon,
  children,
  isMain = false,
  isNested = false,
  // CHANGED: Default state is now strictly false (collapsed)
  defaultOpen = false 
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  // Main Mega Button Style
  if (isMain) {
    return (
      <div className="w-full">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full px-6 py-4 rounded-xl font-semibold transition-all duration-300 flex items-center justify-between group bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 hover:from-blue-700 hover:via-blue-800 hover:to-blue-900 text-white shadow-lg border border-blue-900 hover:shadow-xl hover:scale-[1.01]"
        >
          <div className="flex items-center gap-4">
            {Icon && <Icon className="w-6 h-6 text-blue-100" />}
            <span className="text-base font-bold tracking-wide">{title}</span>
          </div>
          <div className="transition-transform duration-300 group-hover:translate-x-1">
            {isOpen ? (
              <ChevronDown className="w-5 h-5 text-blue-100" />
            ) : (
              <ChevronRight className="w-5 h-5 text-blue-100" />
            )}
          </div>
        </button>

        {isOpen && (
          <div className="mt-3 ml-2 space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
            {children}
          </div>
        )}
      </div>
    );
  }

  // Nested Mega Button Style
  if (isNested) {
    return (
      <div className="w-full">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full px-5 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center justify-between group bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 text-slate-800 border border-blue-300 hover:border-blue-400 hover:shadow-md"
        >
          <div className="flex items-center gap-3">
            {Icon && <Icon className="w-5 h-5 text-blue-600" />}
            <span className="text-sm font-semibold">{title}</span>
          </div>
          <div className="transition-transform duration-300 group-hover:translate-x-0.5">
            {isOpen ? (
              <ChevronDown className="w-4 h-4 text-blue-600" />
            ) : (
              <ChevronRight className="w-4 h-4 text-blue-600" />
            )}
          </div>
        </button>

        {isOpen && (
          <div className="mt-2 ml-3 space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
            {children}
          </div>
        )}
      </div>
    );
  }

  return null;
}