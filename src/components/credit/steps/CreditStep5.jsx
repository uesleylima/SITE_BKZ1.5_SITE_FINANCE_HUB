
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trophy, Gavel, Users, Zap, Clock, TrendingDown, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

// Mock Offers
const MOCK_OFFERS = [
  { id: 1, institution: 'Banco Safra', type: 'Crédito Estruturado', rate: 0.95, installment: 4520, total: 108480, badge: 'Taxa Premium', delay: 1000 },
  { id: 2, institution: 'BTG Pactual', type: 'Home Equity', rate: 0.89, installment: 4450, total: 106800, badge: 'Menor Custo', delay: 3500 },
  { id: 3, institution: 'Itaú Personalité', type: 'Crédito Pessoal', rate: 1.45, installment: 5100, total: 122400, badge: 'Liberação Flash', delay: 5000 },
  { id: 4, institution: 'XP Investimentos', type: 'Colateralizado', rate: 0.92, installment: 4490, total: 107760, badge: '', delay: 8000 },
];

export default function CreditStep5({ onNext }) {
  const [isActive, setIsActive] = useState(false);
  const [offers, setOffers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes

  const startAuction = () => {
    setIsActive(true);
    // Simulate incoming offers
    MOCK_OFFERS.forEach(offer => {
       setTimeout(() => {
          setOffers(prev => [...prev, offer].sort((a, b) => a.rate - b.rate));
       }, offer.delay);
    });
  };

  useEffect(() => {
    if (isActive && timeLeft > 0) {
        const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
        return () => clearInterval(timer);
    }
  }, [isActive, timeLeft]);

  const formatTime = (seconds) => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isActive) {
      return (
        <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500 flex flex-col items-center justify-center min-h-[500px]">
          <div className="relative mb-8">
            <div className="absolute inset-0 bg-yellow-500/20 blur-2xl rounded-full animate-pulse"></div>
            <div className="relative bg-gradient-to-br from-slate-900 to-slate-800 p-8 rounded-full border-2 border-yellow-500/50 shadow-2xl shadow-yellow-900/40">
               <Trophy className="w-20 h-20 text-yellow-500" />
            </div>
          </div>
          
          <div className="text-center max-w-lg space-y-4">
            <h2 className="text-4xl font-bold text-white tracking-tight">Leilão Reverso</h2>
            <p className="text-slate-400 text-lg leading-relaxed">
               Em vez de você procurar os bancos, fazemos os bancos disputarem por você. 
               Inicie agora e receba as primeiras ofertas em tempo real.
            </p>
          </div>
    
          <div className="grid grid-cols-3 gap-4 w-full max-w-lg mt-8">
             <div className="bg-slate-800/50 p-4 rounded-xl text-center border border-white/5 backdrop-blur-sm">
                <Gavel className="w-6 h-6 text-purple-400 mx-auto mb-2" />
                <p className="text-xs text-slate-300 font-medium">Disputa de Taxas</p>
             </div>
             <div className="bg-slate-800/50 p-4 rounded-xl text-center border border-white/5 backdrop-blur-sm">
                <Users className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                <p className="text-xs text-slate-300 font-medium">+15 Parceiros</p>
             </div>
             <div className="bg-slate-800/50 p-4 rounded-xl text-center border border-white/5 backdrop-blur-sm">
                <Zap className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
                <p className="text-xs text-slate-300 font-medium">Resultados Rápidos</p>
             </div>
          </div>
    
          <Button 
            size="lg" 
            onClick={startAuction}
            className="bg-gradient-to-r from-yellow-600 to-yellow-500 hover:from-yellow-500 hover:to-yellow-400 text-black px-12 py-8 text-xl rounded-2xl shadow-[0_0_30px_rgba(234,179,8,0.3)] hover:shadow-[0_0_40px_rgba(234,179,8,0.5)] hover:scale-105 transition-all font-bold mt-10"
          >
            Iniciar Disputa Agora
          </Button>
        </div>
      );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 h-full flex flex-col">
        {/* Header Active */}
        <div className="flex items-center justify-between bg-slate-900/50 p-4 rounded-xl border border-white/10">
            <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                    </span>
                    Leilão em Andamento
                </h2>
                <p className="text-sm text-slate-400">Buscando melhores ofertas...</p>
            </div>
            <div className="text-right">
                <div className="text-xs text-slate-500 uppercase font-bold">Tempo Restante</div>
                <div className="text-2xl font-mono font-bold text-yellow-400">{formatTime(timeLeft)}</div>
            </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2">
            <Button variant="outline" size="sm" className="bg-cyan-500/10 text-cyan-400 border-cyan-500/30 hover:bg-cyan-500/20">
                <TrendingDown className="w-4 h-4 mr-2" /> Menor Custo
            </Button>
            <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white">
                Menor Parcela
            </Button>
            <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white">
                Mais Rápido
            </Button>
        </div>

        {/* Offers Grid */}
        <div className="space-y-3 flex-1 overflow-y-auto custom-scrollbar pr-2">
            <AnimatePresence>
                {offers.map((offer, index) => (
                    <motion.div
                        key={offer.id}
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ type: "spring", stiffness: 300, damping: 24 }}
                        className={cn(
                            "bg-slate-800/40 border p-4 rounded-xl flex items-center justify-between group hover:bg-slate-800/60 transition-colors",
                            index === 0 ? "border-green-500/50 shadow-[0_0_15px_rgba(34,197,94,0.1)] bg-green-900/5" : "border-white/5"
                        )}
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center font-bold text-lg text-slate-300 border border-white/10">
                                {offer.institution.charAt(0)}
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <h3 className="font-bold text-white">{offer.institution}</h3>
                                    {offer.badge && (
                                        <Badge variant="secondary" className="text-[10px] bg-white/10 text-white border-none h-5">
                                            {offer.badge}
                                        </Badge>
                                    )}
                                </div>
                                <p className="text-sm text-slate-400">{offer.type}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-8">
                             <div className="text-right">
                                <p className="text-[10px] text-slate-500 uppercase">Taxa</p>
                                <p className="text-lg font-bold text-green-400">{offer.rate}%</p>
                             </div>
                             <div className="text-right hidden sm:block">
                                <p className="text-[10px] text-slate-500 uppercase">Parcela</p>
                                <p className="text-lg font-bold text-white">
                                    {offer.installment.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })}
                                </p>
                             </div>
                             <div className="text-right hidden md:block">
                                <p className="text-[10px] text-slate-500 uppercase">Total</p>
                                <p className="text-sm font-medium text-slate-300">
                                    {offer.total.toLocaleString('pt-BR', { compactDisplay: 'short', notation: 'compact', style: 'currency', currency: 'BRL' })}
                                </p>
                             </div>
                             
                             <Button onClick={onNext} size="sm" className={cn(
                                 "ml-2",
                                 index === 0 ? "bg-green-600 hover:bg-green-500" : "bg-slate-700 hover:bg-slate-600"
                             )}>
                                Aceitar
                             </Button>
                        </div>
                    </motion.div>
                ))}
            </AnimatePresence>
            
            {offers.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                    <div className="w-12 h-12 border-4 border-slate-700 border-t-cyan-500 rounded-full animate-spin mb-4"></div>
                    <p>Negociando com parceiros...</p>
                </div>
            )}
        </div>
    </div>
  );
}
