
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, Medal, Crown, Sparkles, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/use-toast';

const achievementsList = [
  { id: 'first_positive', title: 'Primeiro Verde', description: 'Terminou o mês com saldo positivo!', icon: Star, color: 'text-yellow-400' },
  { id: 'savings_streak', title: 'Poupador Serial', description: '3 meses seguidos no azul', icon: Trophy, color: 'text-emerald-400' },
  { id: 'meta_hitter', title: 'Na Mosca', description: 'Atingiu a meta de aporte', icon: Medal, color: 'text-blue-400' },
  { id: 'big_saver', title: 'Grande Investidor', description: 'Poupou mais de R$ 5k no mês', icon: Crown, color: 'text-purple-400' },
];

export default function AchievementsSystem({ data }) {
  const [unlocked, setUnlocked] = useState([]);
  const [showNotification, setShowNotification] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!data) return;
    
    const newUnlocks = [];
    
    // Check Logic
    if (data.geracaoCaixa > 0 && !unlocked.includes('first_positive')) {
       newUnlocks.push('first_positive');
    }
    if (data.metaAporte > 0 && data.geracaoCaixa >= data.metaAporte && !unlocked.includes('meta_hitter')) {
       newUnlocks.push('meta_hitter');
    }
    if (data.geracaoCaixa > 5000 && !unlocked.includes('big_saver')) {
       newUnlocks.push('big_saver');
    }

    if (newUnlocks.length > 0) {
       setUnlocked(prev => [...prev, ...newUnlocks]);
       setShowNotification(achievementsList.find(a => a.id === newUnlocks[0]));
       
       // Play sound effect (optional/future)
    }

  }, [data, unlocked]);

  useEffect(() => {
     if(showNotification) {
        const timer = setTimeout(() => setShowNotification(null), 5000);
        return () => clearTimeout(timer);
     }
  }, [showNotification]);

  return (
    <>
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
            className="fixed bottom-8 right-8 z-50 bg-slate-900 border border-yellow-500/30 p-4 rounded-xl shadow-[0_0_30px_rgba(234,179,8,0.2)] flex items-center gap-4 max-w-sm backdrop-blur-xl"
          >
             <div className="relative">
                <div className="absolute inset-0 bg-yellow-500/20 blur-xl rounded-full" />
                <div className="bg-gradient-to-br from-yellow-400 to-orange-500 p-3 rounded-full relative z-10 shadow-lg">
                   <Trophy className="w-6 h-6 text-white" />
                </div>
             </div>
             <div className="flex-1">
                <h4 className="text-sm font-bold text-yellow-100 uppercase tracking-wide">Conquista Desbloqueada!</h4>
                <p className="text-lg font-black text-white leading-none mt-1">{showNotification.title}</p>
                <p className="text-xs text-slate-400 mt-1">{showNotification.description}</p>
             </div>
             <button onClick={() => setShowNotification(null)} className="text-slate-500 hover:text-white">
                <X size={16} />
             </button>
             
             {/* Particles */}
             <div className="absolute -top-2 -right-2">
                <Sparkles className="w-6 h-6 text-yellow-300 animate-spin-slow" />
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
