import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { User, CheckCircle2 } from 'lucide-react';
import { metasUtils } from '@/utils/metasUtils';
import { cn } from '@/lib/utils';

const MetasJornada = ({ metas }) => {
  const scrollRef = useRef(null);

  // Sort: Completed first, then by progress descending
  const sortedMetas = [...metas].sort((a, b) => {
    if (a.status === 'completed' && b.status !== 'completed') return 1;
    if (a.status !== 'completed' && b.status === 'completed') return -1;
    
    const progA = metasUtils.calculateProgress(a.valor_atual, a.valor_meta);
    const progB = metasUtils.calculateProgress(b.valor_atual, b.valor_meta);
    return progA - progB; // Ascending visual flow
  });

  if (metas.length === 0) return null;

  return (
    <div className="w-full bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 overflow-hidden relative">
      <h3 className="text-sm font-bold text-slate-500 mb-6 uppercase tracking-wider flex items-center gap-2">
        <User className="w-4 h-4" /> Sua Jornada Financeira
      </h3>
      
      <div 
        ref={scrollRef}
        className="flex items-center gap-4 overflow-x-auto pb-6 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-700 px-4"
      >
        {/* Start Point */}
        <div className="flex-shrink-0 flex flex-col items-center gap-2 relative z-10">
          <div className="w-12 h-12 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-lg border-4 border-white dark:border-slate-800">
            <User className="w-6 h-6" />
          </div>
          <span className="text-xs font-bold bg-slate-200 px-2 py-1 rounded text-slate-600">INÍCIO</span>
        </div>

        {/* Connecting Line */}
        <div className="absolute top-[4.5rem] left-0 right-0 h-1 bg-slate-200 dark:bg-slate-800 z-0" />

        {/* Metas Steps */}
        {sortedMetas.map((meta, index) => {
          const progress = metasUtils.calculateProgress(meta.valor_atual, meta.valor_meta);
          const isCompleted = meta.status === 'completed' || progress >= 100;
          const Icon = metasUtils.getIconComponent(meta.icone);
          
          return (
            <React.Fragment key={meta.id}>
              {/* Connector */}
              <div className={`h-1 w-12 flex-shrink-0 ${isCompleted ? 'bg-green-500' : 'bg-slate-200 dark:bg-slate-700'} relative z-0 transition-colors duration-1000`} />
              
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
                className="flex-shrink-0 flex flex-col items-center gap-3 relative z-10 cursor-pointer group"
                onClick={() => {
                  const el = document.getElementById(`meta-card-${meta.id}`);
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
              >
                <div className="relative">
                  <div className={cn(
                    "w-14 h-14 rounded-full flex items-center justify-center shadow-md border-4 border-white dark:border-slate-800 transition-all duration-300 group-hover:scale-110",
                    isCompleted ? "bg-green-100 text-green-600" : "bg-white dark:bg-slate-800 text-slate-500"
                  )}>
                     {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : <Icon className="w-6 h-6" />}
                  </div>
                  
                  {/* Circular Progress Indicator */}
                  {!isCompleted && (
                    <svg className="absolute -top-[4px] -left-[4px] w-[64px] h-[64px] rotate-[-90deg]">
                       <circle cx="32" cy="32" r="28" className="stroke-slate-200 dark:stroke-slate-700 fill-none stroke-[3px]" />
                       <circle 
                          cx="32" cy="32" r="28" 
                          className="stroke-blue-500 fill-none stroke-[3px] transition-all duration-1000"
                          strokeDasharray="175"
                          strokeDashoffset={175 - (175 * progress) / 100}
                          strokeLinecap="round"
                       />
                    </svg>
                  )}
                </div>

                <div className="flex flex-col items-center text-center max-w-[100px]">
                   <span className="text-xs font-bold text-slate-900 dark:text-white truncate w-full px-1">{meta.titulo}</span>
                   <span className={cn(
                     "text-[10px] font-bold px-1.5 py-0.5 rounded-full mt-1",
                     metasUtils.getCategoriaBadgeColor(meta.categoria)
                   )}>
                     {isCompleted ? '100%' : `${Math.round(progress)}%`}
                   </span>
                </div>
              </motion.div>
            </React.Fragment>
          );
        })}

        {/* End Point */}
        <div className="h-1 w-12 flex-shrink-0 bg-slate-200 dark:bg-slate-700 relative z-0" />
        <div className="flex-shrink-0 flex flex-col items-center gap-2 relative z-10">
          <div className="w-12 h-12 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center shadow-lg border-4 border-white dark:border-slate-800">
             <span className="text-xl">🏆</span>
          </div>
          <span className="text-xs font-bold bg-slate-200 px-2 py-1 rounded text-slate-600">SUCESSO</span>
        </div>

      </div>
    </div>
  );
};

export default MetasJornada;