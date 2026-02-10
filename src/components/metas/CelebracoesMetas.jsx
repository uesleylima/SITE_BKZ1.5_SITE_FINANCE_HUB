
import React, { useEffect, useState } from 'react';
import ReactConfetti from 'react-confetti';
import { useWindowSize } from 'react-use';
import { motion, AnimatePresence } from 'framer-motion';

export default function CelebracoesMetas({ trigger, type, onComplete }) {
  const { width, height } = useWindowSize();
  const [showConfetti, setShowConfetti] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);

  useEffect(() => {
    if (trigger) {
      setShowConfetti(true);
      setShowOverlay(true);
      
      const timer = setTimeout(() => {
        setShowConfetti(false);
        setShowOverlay(false);
        if (onComplete) onComplete();
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [trigger, onComplete]);

  if (!showOverlay) return null;

  const messages = {
    primeira_meta: { title: "Primeira Meta Criada!", emoji: "🚀", text: "O primeiro passo foi dado." },
    primeiro_aporte: { title: "Primeiro Aporte!", emoji: "🌱", text: "Seu dinheiro começou a trabalhar." },
    progresso_50: { title: "Metade do Caminho!", emoji: "⭐", text: "Você está cada vez mais perto." },
    conclusao: { title: "Meta Conquistada!", emoji: "🏆", text: "Parabéns por essa vitória incrível!" }
  };

  const content = messages[type] || messages.conclusao;

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center">
      {showConfetti && (
        <ReactConfetti
          width={width}
          height={height}
          numberOfPieces={200}
          recycle={false}
          colors={['#10B981', '#3B82F6', '#F59E0B', '#8B5CF6']}
        />
      )}
      
      <AnimatePresence>
        {showOverlay && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="bg-slate-900/90 backdrop-blur-xl border border-emerald-500/50 p-8 rounded-3xl text-center shadow-2xl max-w-sm mx-4 relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-emerald-500/10 blur-3xl rounded-full" />
            
            <motion.div 
               animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.2, 1] }}
               transition={{ duration: 0.5, delay: 0.2 }}
               className="text-6xl mb-4 block"
            >
              {content.emoji}
            </motion.div>
            
            <h2 className="text-2xl font-black text-white mb-2 tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              {content.title}
            </h2>
            <p className="text-slate-400 text-lg">
              {content.text}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
