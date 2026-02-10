import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';

export default function CurrencyInput({ value, onChange, label, hint, required, className, placeholder }) {
  const [displayValue, setDisplayValue] = useState('');

  useEffect(() => {
    if (value !== undefined && value !== null && value !== '') {
      const formatted = new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
      }).format(value);
      setDisplayValue(formatted);
    } else if (value === 0) {
        setDisplayValue('R$ 0,00');
    } else {
        setDisplayValue('');
    }
  }, [value]);

  const handleChange = (e) => {
    const rawValue = e.target.value.replace(/\D/g, '');
    const numericValue = rawValue ? Number(rawValue) / 100 : '';
    
    onChange(numericValue);
  };

  return (
    <div className={cn("space-y-1.5", className)}>
        {(label || hint) && (
             <div className="flex items-baseline justify-between">
                {label && (
                    <Label className="text-xs font-medium text-slate-300">
                        {label}
                        {required && <span className="text-red-400 ml-1">*</span>}
                    </Label>
                )}
                {hint && (
                    <span className="text-[10px] text-slate-500 italic text-right max-w-[60%] leading-tight">
                        {hint}
                    </span>
                )}
            </div>
        )}
      <Input
        value={displayValue}
        onChange={handleChange}
        placeholder={placeholder || "R$ 0,00"}
        className="w-full bg-slate-800/50 border-slate-700/50 text-white placeholder-slate-500 focus:border-cyan-500 focus:ring-cyan-500 transition-all"
      />
    </div>
  );
}