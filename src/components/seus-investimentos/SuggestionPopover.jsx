
import React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';

const SUGGESTIONS = [
    'Safra', 'Itaú', 'Bradesco', 'Santander', 'Nubank', 
    'Inter', 'BTG Pactual', 'XP Investimentos', 'Rico', 'C6 Bank'
];

export default function SuggestionPopover({ inputValue, onSelect, isOpen }) {
  if (!isOpen || !inputValue || inputValue.length < 2) return null;

  const filtered = SUGGESTIONS.filter(s => 
      s.toLowerCase().includes(inputValue.toLowerCase())
  );

  if (filtered.length === 0) return null;

  return (
    <div className="absolute z-50 w-full mt-1 bg-slate-800 border border-slate-700/50 rounded-lg shadow-xl overflow-hidden animate-in fade-in zoom-in-95">
        <ScrollArea className="max-h-48">
            <div className="p-1">
                {filtered.map((suggestion) => (
                    <button
                        key={suggestion}
                        type="button"
                        onClick={() => onSelect(suggestion)}
                        className="w-full text-left px-3 py-2 text-sm text-slate-300 hover:bg-slate-700/50 hover:text-white rounded-md transition-colors"
                    >
                        {suggestion}
                    </button>
                ))}
            </div>
        </ScrollArea>
    </div>
  );
}
