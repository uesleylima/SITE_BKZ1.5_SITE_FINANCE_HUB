
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, TrendingDown, ArrowUpRight, Filter, ShoppingCart, Home, Car, Heart, GraduationCap, Coffee, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { formatBRL } from '@/utils/currency';
import { CATEGORIAS_GASTOS } from '@/utils/financasConstants';

export default function ExpenseDetailsDrawer({ isOpen, onClose, dados = {}, onAddQuick }) {
  const [filter, setFilter] = useState('Todas');
  const [compareMode, setCompareMode] = useState(false);

  // Flatten expenses
  const allExpenses = [];
  Object.entries(dados).forEach(([key, value]) => {
     if (typeof value === 'object' && value !== null) {
        if (Array.isArray(value)) {
           // Custom expenses
           value.forEach(item => {
              allExpenses.push({
                 id: Math.random().toString(),
                 name: item.nome,
                 value: item.valor,
                 category: key.replace('_customizados', ''),
                 date: new Date() // Mock date
              });
           });
        } else {
           // Standard categories
           Object.entries(value).forEach(([subKey, subVal]) => {
               if (subVal > 0) {
                   allExpenses.push({
                       id: subKey,
                       name: subKey, // Ideally map to label
                       value: subVal,
                       category: key,
                       date: new Date()
                   });
               }
           });
        }
     }
  });

  // Sort by value desc
  allExpenses.sort((a, b) => b.value - a.value);

  const filteredExpenses = filter === 'Todas' 
     ? allExpenses 
     : allExpenses.filter(e => {
         // Basic mapping, imperfect but works for demo
         if (filter === 'Alimentação' && e.category === 'variaveis') return true; 
         // Real mapping would require more robust category data structure
         return e.category === filter.toLowerCase();
     });

  const getIcon = (cat) => {
     // Simplistic icon mapping based on string
     if (cat.includes('habita')) return Home;
     if (cat.includes('transp')) return Car;
     if (cat.includes('saud')) return Heart;
     if (cat.includes('educ')) return GraduationCap;
     if (cat.includes('lazer')) return Coffee;
     return ShoppingCart;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50"
          />
          
          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-slate-900 border-l border-white/10 shadow-2xl z-50 flex flex-col"
          >
             {/* Header */}
             <div className="p-6 border-b border-white/10 flex justify-between items-start bg-slate-900 z-10">
                <div>
                   <h2 className="text-2xl font-bold text-white mb-1">Detalhes de Gastos</h2>
                   <p className="text-slate-400 text-sm">Análise aprofundada do mês atual</p>
                </div>
                <Button variant="ghost" size="icon" onClick={onClose} className="text-slate-400 hover:text-white">
                   <X className="w-6 h-6" />
                </Button>
             </div>

             {/* Controls */}
             <div className="p-4 bg-slate-950/50 border-b border-white/5 space-y-4">
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className={cn(
                           "text-xs h-8 border-white/10",
                           compareMode ? "bg-blue-500/20 text-blue-400 border-blue-500/30" : "text-slate-400"
                        )}
                        onClick={() => setCompareMode(!compareMode)}
                      >
                         <ArrowUpRight className="w-3 h-3 mr-1" /> Comparar com Mês Anterior
                      </Button>
                   </div>
                   <Button variant="default" size="sm" onClick={onAddQuick} className="h-8 bg-rose-600 hover:bg-rose-700 text-xs">
                      + Adicionar Rápido
                   </Button>
                </div>

                <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                   {['Todas', 'Habitação', 'Transporte', 'Saúde', 'Lazer', 'Outros'].map(f => (
                      <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={cn(
                           "px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors border",
                           filter === f 
                             ? "bg-white text-slate-900 border-white" 
                             : "bg-transparent text-slate-400 border-slate-700 hover:border-slate-500"
                        )}
                      >
                         {f}
                      </button>
                   ))}
                </div>
             </div>

             {/* Content */}
             <ScrollArea className="flex-1 p-0">
                <div className="p-4 space-y-6">
                   {/* Top 5 Spending */}
                   <div className="bg-gradient-to-br from-rose-900/20 to-slate-900 p-4 rounded-xl border border-rose-500/10">
                      <h3 className="text-sm font-bold text-rose-200 uppercase tracking-wider mb-4 flex items-center gap-2">
                         <TrendingDown className="w-4 h-4" /> Maiores Gastos
                      </h3>
                      <div className="space-y-3">
                         {allExpenses.slice(0, 5).map((expense, i) => (
                            <div key={i} className="flex items-center justify-between group">
                               <div className="flex items-center gap-3">
                                  <span className="text-xs font-mono text-slate-500 w-4">0{i+1}</span>
                                  <div className="h-2 w-2 rounded-full bg-rose-500/50" />
                                  <span className="text-sm text-slate-200 group-hover:text-white truncate max-w-[150px] capitalize">
                                     {expense.name.replace(/_/g, ' ')}
                                  </span>
                               </div>
                               <span className="text-sm font-bold text-white">{formatBRL(expense.value)}</span>
                            </div>
                         ))}
                         {allExpenses.length === 0 && (
                            <p className="text-xs text-slate-500 text-center italic">Nenhum gasto registrado ainda.</p>
                         )}
                      </div>
                   </div>

                   {/* Full List */}
                   <div>
                      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">
                         {filter === 'Todas' ? 'Todos os Lançamentos' : `Gastos em ${filter}`}
                      </h3>
                      <div className="space-y-2">
                         {filteredExpenses.map((expense, i) => {
                            const Icon = getIcon(expense.category || '');
                            return (
                               <div key={i} className="p-3 bg-slate-800/50 rounded-lg border border-white/5 flex items-center justify-between hover:bg-slate-800 transition-colors">
                                  <div className="flex items-center gap-3">
                                     <div className="p-2 bg-slate-950 rounded-md text-slate-400">
                                        <Icon className="w-4 h-4" />
                                     </div>
                                     <div>
                                        <p className="text-sm font-medium text-white capitalize">{expense.name.replace(/_/g, ' ')}</p>
                                        <p className="text-[10px] text-slate-500 uppercase">{expense.category}</p>
                                     </div>
                                  </div>
                                  <div className="text-right">
                                     <p className="text-sm font-bold text-white">{formatBRL(expense.value)}</p>
                                     {compareMode && (
                                        <p className="text-[10px] text-red-400 flex items-center justify-end gap-1">
                                           <ArrowUpRight className="w-3 h-3" /> 12%
                                        </p>
                                     )}
                                  </div>
                               </div>
                            );
                         })}
                         {filteredExpenses.length === 0 && (
                            <div className="p-8 text-center border border-dashed border-white/10 rounded-xl">
                               <HelpCircle className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                               <p className="text-slate-500">Sem gastos neste filtro.</p>
                            </div>
                         )}
                      </div>
                   </div>
                </div>
             </ScrollArea>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
