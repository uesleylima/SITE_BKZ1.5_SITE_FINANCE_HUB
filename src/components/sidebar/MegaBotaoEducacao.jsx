import React, { useState } from 'react';
import { BookOpen, ChevronRight, ChevronDown, AlertCircle } from 'lucide-react';

export default function MegaBotaoEducacao() {
  // FIXED: Default state is now strictly false (collapsed)
  const [isOpen, setIsOpen] = useState(false);

  const subitens = [
    { label: 'Análise Técnica em Bolsa', vazio: true },
    { label: 'Cursos Gerais de Mercado Financeiro', vazio: true },
    { label: 'Cursos Recomendados', vazio: true }
  ];

  return (
    <div className="space-y-0 px-2 mt-4 pb-8">
      {/* MEGA BOTÃO PRINCIPAL */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-3 px-4 text-sm font-bold uppercase tracking-widest transition-all rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 hover:border-slate-400 shadow-sm hover:shadow-md"
      >
        <div className="flex items-center gap-3">
          <BookOpen className="w-5 h-5 text-slate-600" />
          <span>EDUCAÇÃO CONTINUADA</span>
        </div>
        <div className="transition-transform duration-300">
          {isOpen ? (
            <ChevronDown className="w-5 h-5 text-slate-600" />
          ) : (
            <ChevronRight className="w-5 h-5 text-slate-600" />
          )}
        </div>
      </button>

      {/* CONTEÚDO EXPANDÍVEL */}
      {isOpen && (
        <div className="mt-3 ml-2 space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
          {subitens.map((item, idx) => (
            <div
              key={idx}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-4"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-slate-400 mt-1 shrink-0" />
                <div>
                  <h4 className="text-sm font-semibold text-slate-800">
                    {item.label}
                  </h4>
                  <p className="text-xs text-slate-600 mt-1">
                    Conteúdo em construção
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}