import React, { useEffect } from 'react';
import { X, Wallet, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import FinancasPessoaisGrid from './FinancasPessoaisGrid';

export default function FinancasPessoaisExpandido({ isOpen, onClose }) {
  
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-white flex flex-col animate-in fade-in duration-300">
      <div className="h-16 border-b border-slate-200 flex items-center justify-between px-6 bg-white shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-4">
            <div className="bg-emerald-100 p-2 rounded-lg">
                <Wallet className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
                <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    Finanças Pessoais
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200">
                        Modo Expandido
                    </span>
                </h1>
                <p className="text-xs text-slate-500 hidden sm:block">
                    Gestão completa com 4 categorias de receitas e 4 de gastos
                </p>
            </div>
        </div>

        <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 text-sm text-slate-500 bg-slate-50 px-3 py-1.5 rounded-md border border-slate-100">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                <span>Análise Categorizada</span>
            </div>

            <div className="h-8 w-px bg-slate-200 mx-2" />
            
            <Button 
                variant="ghost" 
                size="icon" 
                onClick={onClose}
                className="hover:bg-red-50 hover:text-red-600 transition-all duration-200 rounded-lg group"
                title="Fechar Modo Expandido (Esc)"
            >
                <X className="w-6 h-6 text-slate-400 group-hover:text-red-600 transition-colors" />
            </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-slate-50/50 p-4 md:p-8">
         <div className="max-w-[1800px] mx-auto h-full flex flex-col">
            <FinancasPessoaisGrid />
         </div>
      </div>
    </div>
  );
}