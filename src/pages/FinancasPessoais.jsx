
import React from 'react';
import { useNavigate } from 'react-router-dom';
import FinancasPessoaisGrid from '@/components/financas/FinancasPessoaisGrid';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { ArrowLeft, Sparkles, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

export default function FinancasPessoais() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500/30 selection:text-cyan-200 overflow-x-hidden">
      
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-cyan-500/10 rounded-full blur-[160px] opacity-40 mix-blend-screen animate-pulse duration-3000" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[140px] opacity-30 mix-blend-screen" />
        <div className="absolute inset-0 bg-[url('/img/noise.svg')] opacity-[0.03] mix-blend-overlay" />
      </div>

      <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col min-h-screen">
        
        {/* Header Section */}
        <header className="mb-10 space-y-6">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center justify-between"
          >
             <Button 
               variant="ghost" 
               className="group text-slate-400 hover:text-white hover:bg-white/5 -ml-4"
               onClick={() => navigate(-1)}
             >
               <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
               Voltar para Dashboard
             </Button>

             <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
               <span className="relative flex h-2 w-2">
                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                 <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
               </span>
               <span className="text-[10px] font-bold tracking-wider text-emerald-400 uppercase">Sistema Online</span>
             </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="relative"
          >
             <div className="absolute -left-4 top-0 w-1 h-full bg-gradient-to-b from-cyan-400 to-blue-600 rounded-full opacity-80" />
             <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white mb-2 flex items-center gap-3">
               Finanças Pessoais <Sparkles className="w-6 h-6 text-yellow-400/80" />
             </h1>
             <p className="text-lg text-slate-400 max-w-2xl leading-relaxed">
               Monitore suas receitas, controle gastos e otimize sua geração de caixa em tempo real com a tecnologia BKZ.
             </p>
          </motion.div>
        </header>

        {/* Main Grid Content */}
        <main className="flex-1">
          <ErrorBoundary>
            <FinancasPessoaisGrid />
          </ErrorBoundary>
        </main>

        {/* Footer Info */}
        <footer className="mt-12 pt-8 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-4">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-slate-600" />
            <span>Última sincronização: Agora mesmo</span>
          </div>
          <p>© 2026 BKZ Capital. Módulo Financeiro Avançado.</p>
        </footer>

      </div>
    </div>
  );
}
