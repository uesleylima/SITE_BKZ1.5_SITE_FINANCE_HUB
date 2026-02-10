import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home, Car, CreditCard, Shield, GraduationCap, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';
export default function MegaBotaoSimulador() {
  return <div className="px-3 mt-2 mb-4">
      <Link to="/simulador-decisoes" className="block w-full overflow-hidden rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group ring-1 ring-white/10">
        <div className="bg-gradient-to-br from-blue-900 to-slate-900 p-4 text-white relative">
            {/* Decorative background element */}
            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-blue-500/20 rounded-full blur-2xl pointer-events-none"></div>

            <h3 className="text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2 text-blue-200">SIMULADOR DE DECISÕES </h3>
            
            <p className="text-[10px] text-slate-300 mb-4 leading-relaxed opacity-90 font-medium">
                Explore as principais decisões financeiras da sua vida:
            </p>

            <div className="grid grid-cols-2 gap-y-2 gap-x-1 mb-4">
                <div className="flex items-center gap-1.5 text-[10px] text-slate-300">
                    <Home className="w-3 h-3 text-blue-400" /> <span>Casa & Moradia</span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-300">
                    <Car className="w-3 h-3 text-blue-400" /> <span>Carro</span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-300">
                    <CreditCard className="w-3 h-3 text-blue-400" /> <span>Dívidas</span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-300">
                    <Shield className="w-3 h-3 text-blue-400" /> <span>Reserva</span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-300">
                    <GraduationCap className="w-3 h-3 text-blue-400" /> <span>Educação</span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-300">
                    <Globe className="w-3 h-3 text-blue-400" /> <span>Projetos</span>
                </div>
            </div>

            <div className="bg-blue-600 hover:bg-blue-500 text-white rounded-lg py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-md">
                Acessar Simulador <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
            </div>
        </div>
      </Link>
    </div>;
}