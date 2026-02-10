
import React from 'react';
import { motion } from 'framer-motion';

export default function FabiSuggestions({ onSelect, pageContext, customSuggestions }) {
  const defaultSuggestions = [
    "Resumo do meu patrimônio",
    "Análise da minha carteira",
    "Minhas próximas metas",
    "Sugestão de investimento"
  ];

  const suggestions = customSuggestions || defaultSuggestions;

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-700">
      {suggestions.map((suggestion, index) => (
        <motion.button
          key={index}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
          onClick={() => onSelect(suggestion)}
          className="whitespace-nowrap px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors border border-slate-200 dark:border-slate-700"
        >
          {suggestion}
        </motion.button>
      ))}
    </div>
  );
}
