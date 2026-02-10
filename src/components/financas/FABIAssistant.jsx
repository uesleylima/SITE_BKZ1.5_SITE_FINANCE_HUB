
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, MessageCircle, Lightbulb, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export default function FABIAssistant({ isOpen, onClose, contextData }) {
  const [messages, setMessages] = useState([
    { type: 'bot', text: 'Olá! Sou a FABI, sua assistente financeira. Analisei seus dados deste mês.' },
    { type: 'bot', text: contextData?.gastos?.total > contextData?.receitas?.total 
        ? 'Notei que seus gastos estão superando as receitas. Quer ver onde podemos economizar?' 
        : 'Parabéns pelo saldo positivo! Que tal revisarmos suas metas de investimento?' 
    }
  ]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: 100 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 100 }}
        className="fixed right-0 top-0 h-full w-full sm:w-[400px] bg-slate-900 border-l border-white/10 shadow-2xl z-50 flex flex-col"
      >
         <div className="p-4 border-b border-white/10 flex justify-between items-center bg-slate-950/50">
             <div className="flex items-center gap-3">
                 <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
                    <Sparkles className="w-5 h-5 text-white" />
                 </div>
                 <div>
                    <h3 className="font-bold text-white">FABI</h3>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider">Inteligência Financeira</p>
                 </div>
             </div>
             <Button variant="ghost" size="icon" onClick={onClose} className="text-slate-400 hover:text-white">
                <X size={20} />
             </Button>
         </div>

         <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-slate-900/50">
             {messages.map((msg, idx) => (
                 <motion.div 
                   key={idx}
                   initial={{ opacity: 0, y: 10 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ delay: idx * 0.1 }}
                   className={cn(
                     "max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed",
                     msg.type === 'bot' 
                       ? "bg-slate-800 text-slate-200 rounded-tl-none border border-white/5" 
                       : "bg-blue-600 text-white ml-auto rounded-tr-none"
                   )}
                 >
                     {msg.text}
                 </motion.div>
             ))}
         </div>

         <div className="p-4 border-t border-white/10 bg-slate-950">
             <div className="grid grid-cols-2 gap-2 mb-4">
                 <Button variant="outline" size="sm" className="text-xs border-white/10 hover:bg-white/5 text-slate-400">
                    <Lightbulb className="w-3 h-3 mr-2" /> Dicas Economia
                 </Button>
                 <Button variant="outline" size="sm" className="text-xs border-white/10 hover:bg-white/5 text-slate-400">
                    <TrendingUp className="w-3 h-3 mr-2" /> Investimentos
                 </Button>
             </div>
             <div className="relative">
                <input 
                  type="text" 
                  placeholder="Pergunte algo para FABI..." 
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-purple-500/50 transition-colors"
                />
                <button className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-400 hover:text-purple-300">
                   <MessageCircle size={18} />
                </button>
             </div>
         </div>
      </motion.div>
    </AnimatePresence>
  );
}
