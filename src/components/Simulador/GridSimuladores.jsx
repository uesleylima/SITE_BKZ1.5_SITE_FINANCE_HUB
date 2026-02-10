
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Star, Zap, Home, Car, Banknote, Shield, Umbrella, Plane, MoreHorizontal, Hammer, Smartphone, TrendingDown, Percent, Briefcase, RefreshCw, GraduationCap, Calculator, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { simuladorService } from '@/services/simuladorService';
import { useToast } from '@/components/ui/use-toast';

// Extended Icon Map
const iconsMap = {
  Home, Car, Banknote, Shield, Umbrella, Plane, Zap, MoreHorizontal,
  Calculator, Hammer, Smartphone, TrendingDown, Percent, Briefcase, RefreshCw, GraduationCap, ShieldCheck,
  CreditCard: Banknote,
  Sunrise: Umbrella,
  Coins: Banknote,
  Landmark: Home
};

export default function GridSimuladores({ selectedCategoryId, onSelectSimulator }) {
  const [simulators, setSimulators] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (selectedCategoryId) {
      setLoading(true);
      simuladorService.getToolsByCategory(selectedCategoryId)
        .then(data => {
          setSimulators(data);
        })
        .catch(err => {
          console.error(err);
          toast({ title: "Erro", description: "Falha ao carregar simuladores.", variant: "destructive" });
          setSimulators([]);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
        setSimulators([]);
    }
  }, [selectedCategoryId, toast]);

  if (!selectedCategoryId) {
      return (
        <div className="text-center py-20 bg-white/5 rounded-xl border border-white/5 border-dashed">
            <p className="text-slate-400 text-lg">Selecione uma categoria acima para ver os simuladores disponíveis.</p>
        </div>
      );
  }

  if (loading) {
     return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {[1,2,3].map(i => (
              <div key={i} className="h-[280px] rounded-xl bg-white/5 animate-pulse border border-white/5 flex flex-col p-6">
                 <div className="w-12 h-12 rounded-xl bg-white/10 mb-5" />
                 <div className="h-6 w-3/4 bg-white/10 rounded mb-2" />
                 <div className="h-4 w-full bg-white/10 rounded mb-1" />
                 <div className="h-10 w-full bg-white/10 rounded mt-auto" />
              </div>
           ))}
        </div>
     )
  }

  if (simulators.length === 0) {
    return (
      <div className="text-center py-20 bg-white/5 rounded-xl border border-white/5 border-dashed">
        <p className="text-slate-400">Nenhum simulador cadastrado para esta categoria.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {simulators.map((sim, index) => {
         const Icon = iconsMap[sim.icon] || Zap;
         // Assuming is_recommended is a boolean or check for specific flag
         const isRecommended = sim.is_recommended || false;
         
         return (
            <motion.div
              key={sim.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05, duration: 0.4 }}
              className="bg-slate-900/50 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:bg-slate-800 hover:border-blue-500/30 transition-all group relative overflow-hidden flex flex-col h-full shadow-lg hover:shadow-xl"
            >
              {isRecommended && (
                <div className="absolute top-0 right-0 p-3 z-10">
                  <span className="bg-yellow-500/10 text-yellow-300 text-[10px] px-2 py-1 rounded-full font-bold flex items-center gap-1 border border-yellow-500/20 shadow-[0_0_10px_rgba(234,179,8,0.1)]">
                    <Star className="w-3 h-3 fill-yellow-300" /> RECOMENDADO
                  </span>
                </div>
              )}
              
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600/20 to-blue-900/20 border border-blue-500/20 flex items-center justify-center mb-5 text-blue-400 group-hover:scale-110 group-hover:border-blue-500/50 transition-all duration-300">
                <Icon className="w-6 h-6" />
              </div>
    
              <h4 className="text-lg font-bold text-white mb-2 group-hover:text-blue-300 transition-colors">{sim.name}</h4>
              <p className="text-sm text-slate-400 mb-4 flex-grow leading-relaxed">{sim.short_description || sim.description}</p>
              
              {sim.pain_text && (
                <div className="bg-red-950/20 border border-red-500/10 rounded-lg p-3 mb-6">
                   <p className="text-xs text-red-300/80 italic">"{sim.pain_text}"</p>
                </div>
              )}
    
              <Button 
                className={cn(
                   "w-full justify-between transition-all mt-auto",
                   isRecommended 
                      ? "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20 border-transparent" 
                      : "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-slate-600"
                )}
                onClick={() => onSelectSimulator(sim)}
              >
                Simular Agora <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </motion.div>
         )
      })}
    </div>
  );
}
