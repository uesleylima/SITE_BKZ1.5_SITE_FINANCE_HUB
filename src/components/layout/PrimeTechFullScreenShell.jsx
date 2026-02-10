
import React, { useEffect } from 'react';
import { X, Activity, Command } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export default function PrimeTechFullScreenShell({ 
  children, 
  onClose, 
  title = "Cockpit Financeiro", 
  subtitle = "Visão Geral do Sistema",
  className 
}) {
  
  // Body scroll lock
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  // Keyboard handler for ESC
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9999] bg-slate-950 text-slate-200 overflow-hidden flex flex-col font-sans"
      >
        
        {/* === ATMOSPHERIC EFFECTS === */}
        
        {/* 1. Neon Glows */}
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[160px] pointer-events-none mix-blend-screen" />
        <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[180px] pointer-events-none mix-blend-screen" />
        <div className="absolute bottom-[-10%] left-[10%] w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[180px] pointer-events-none mix-blend-screen" />

        {/* 2. HUD Gridlines */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:72px_72px] pointer-events-none" />

        {/* 3. Scanlines */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.02]" 
             style={{ backgroundImage: 'linear-gradient(transparent 50%, rgba(0, 0, 0, 0.5) 50%)', backgroundSize: '100% 4px' }} 
        />

        {/* 4. Vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(5,10,20,0.8)_100%)] pointer-events-none" />

        {/* === SHELL CONTENT === */}
        
        {/* Header */}
        <div className="relative z-50 flex items-center justify-between px-6 py-4 border-b border-white/5 bg-slate-950/50 backdrop-blur-md">
          <div className="flex flex-col">
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                <span className="w-2 h-8 bg-cyan-500 rounded-sm inline-block shadow-[0_0_10px_rgba(6,182,212,0.5)]"></span>
                {title}
              </h1>
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-mono text-emerald-400">
                <div className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </div>
                REALTIME
              </div>
            </div>
            {subtitle && <p className="text-sm text-slate-400 mt-0.5 ml-4 font-light tracking-wide">{subtitle}</p>}
          </div>

          <button 
            onClick={onClose}
            className="group relative p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 hover:border-cyan-500/30 transition-all duration-300 hover:shadow-[0_0_15px_rgba(6,182,212,0.2)]"
          >
            <X className="w-5 h-5 text-slate-300 group-hover:text-white" />
          </button>
        </div>

        {/* Main Stage (Scrollable) */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden relative custom-scrollbar p-4 sm:p-6 lg:p-10">
           <div className="max-w-[1600px] mx-auto h-full flex flex-col">
              
              {/* Glass Container */}
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.4 }}
                className={cn(
                  "relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-6 md:p-8 ring-1 ring-white/5 min-h-min",
                  className
                )}
              >
                  {children}
              </motion.div>

           </div>
        </div>

        {/* Footer */}
        <div className="relative z-50 py-2 px-6 border-t border-white/5 bg-slate-950/80 backdrop-blur-sm flex justify-between items-center text-[10px] text-slate-500 font-mono uppercase tracking-widest">
           <div className="flex items-center gap-2">
              <Activity className="w-3 h-3 text-cyan-500" />
              <span>System Operational</span>
           </div>
           <div className="flex items-center gap-2">
              <span>Press</span>
              <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/20 text-slate-300 font-sans font-bold text-[9px]">ESC</kbd>
              <span>to close cockpit</span>
           </div>
        </div>

      </motion.div>
    </AnimatePresence>
  );
}
