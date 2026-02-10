
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Lightbulb, ArrowRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

const TIPS = [
  { title: "CPF na Nota Fiscal", desc: "Alguns estados devolvem parte do ICMS. Verifique os programas de nota fiscal da sua região." },
  { title: "Saúde sem Limites", desc: "Despesas médicas não têm teto de dedução. Guarde todos os recibos, inclusive de terapias." },
  { title: "Previdência Privada", desc: "PGBL permite abater até 12% da renda bruta anual. Ideal para quem faz a declaração completa." },
  { title: "Dependentes", desc: "Verifique se seus dependentes tiveram renda. Às vezes, declarar separadamente é mais vantajoso." }
];

export default function IrTipOfDay() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
        setIndex((prev) => (prev + 1) % TIPS.length);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="max-w-6xl mx-auto px-6 mt-6">
        <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 flex items-center justify-between overflow-hidden"
        >
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500"></div>
            
            <div className="flex items-center gap-4 z-10">
                <div className="bg-blue-500/20 p-2 rounded-full text-blue-400 shrink-0">
                    <Lightbulb className="w-5 h-5" />
                </div>
                <AnimatePresence mode="wait">
                    <motion.div 
                        key={index}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                    >
                        <h4 className="text-blue-200 font-bold text-sm inline mr-2">{TIPS[index].title}:</h4>
                        <span className="text-slate-300 text-sm">{TIPS[index].desc}</span>
                    </motion.div>
                </AnimatePresence>
            </div>

            <div className="flex items-center gap-3 z-10 pl-4">
                <Button size="sm" variant="ghost" className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/20 h-8 text-xs">
                    Ver Oportunidades <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
                <button onClick={() => setVisible(false)} className="text-slate-500 hover:text-slate-400">
                    <X className="w-4 h-4" />
                </button>
            </div>
        </motion.div>
    </div>
  );
}
