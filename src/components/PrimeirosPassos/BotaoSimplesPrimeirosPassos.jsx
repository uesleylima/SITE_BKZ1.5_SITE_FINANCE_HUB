import React, { useState } from 'react';
import { ChevronRight, ChevronDown, BookOpen } from 'lucide-react';
import GridPrimeirosPassos from './GridPrimeirosPassos';

export default function BotaoSimplesPrimeirosPassos({ titulo, icone: Icone, CustomGrid }) {
  const [isOpen, setIsOpen] = useState(false);

  // Default to GridPrimeirosPassos if no CustomGrid is provided
  const GridComponent = CustomGrid || GridPrimeirosPassos;

  return (
    <div className="space-y-0 w-full mb-3">
      {/* BOTÃO SIMPLES */}
      <button
        onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsOpen(!isOpen);
        }}
        className={`w-full flex items-center justify-between py-2.5 px-4 text-sm font-medium transition-all rounded-lg border group ${
            isOpen 
             ? 'bg-blue-100 text-blue-900 border-blue-300 shadow-sm' 
             : 'bg-white/60 hover:bg-white text-slate-700 border-slate-200 hover:border-blue-300'
        }`}
      >
        <div className="flex items-center gap-3">
          {Icone ? (
             <Icone className={`w-4 h-4 transition-colors ${isOpen ? 'text-blue-700' : 'text-slate-500 group-hover:text-blue-600'}`} />
          ) : (
             <BookOpen className={`w-4 h-4 transition-colors ${isOpen ? 'text-blue-700' : 'text-slate-500 group-hover:text-blue-600'}`} />
          )}
          <span className="font-semibold tracking-tight">{titulo}</span>
        </div>
        <div className="transition-transform duration-300">
          {isOpen ? (
            <ChevronDown className="w-4 h-4 text-blue-600" />
          ) : (
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-500" />
          )}
        </div>
      </button>

      {/* GRID EXPANDÍVEL */}
      {isOpen && (
        <div className="mt-2 ml-1 animate-in fade-in slide-in-from-top-2 duration-300">
          <GridComponent />
        </div>
      )}
    </div>
  );
}