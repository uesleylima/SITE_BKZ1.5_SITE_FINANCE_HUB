import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, TrendingUp, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export default function MegaBotaoResumoFinanceiro() {
  const navigate = useNavigate();

  return (
    <div 
      className="w-full bg-white rounded-2xl p-5 border border-blue-200 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.01] group relative overflow-hidden flex flex-col justify-between animate-in fade-in zoom-in-95"
    >
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 relative z-10 mb-4">
        <div className="flex items-center gap-3 flex-1 w-full text-left">
          <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0 border-2 border-blue-200 group-hover:border-blue-600 transition-colors">
            <BarChart3 size={24} className="text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-base font-bold text-[#0B2859] mb-0.5 font-sans">
              Resumo Financeiro
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed font-sans">
              Visualize seu panorama financeiro completo
            </p>
          </div>
        </div>
      </div>

      <Button 
        onClick={() => navigate('/resumo-financeiro')}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-md group-hover:shadow-lg transition-all flex items-center justify-between"
      >
        <span className="flex items-center gap-2">
            <TrendingUp size={16} />
            Resumo Geral
        </span>
        <ArrowRight size={16} className="opacity-70" />
      </Button>

      {/* Decorative Background Element */}
      <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-blue-50 rounded-full opacity-50 z-0 pointer-events-none group-hover:scale-110 transition-transform" />
    </div>
  );
}