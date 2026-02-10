
import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { maskCurrencyInput, parseCurrency, formatCurrency } from '@/utils/currencyFormatter';
import { cn } from '@/lib/utils';

export default function CurrencyInput({ 
  value, 
  onChange, 
  label, 
  placeholder = "R$ 0,00", 
  disabled = false,
  className,
  id
}) {
  const [displayValue, setDisplayValue] = useState('');

  useEffect(() => {
    if (value !== undefined && value !== null) {
      // If the incoming value is a number, format it correctly
      // If it's 0, verify if it's meant to be empty or 0. usually 0 is R$ 0,00
      setDisplayValue(formatCurrency(value));
    } else {
      setDisplayValue('');
    }
  }, [value]);

  const handleChange = (e) => {
    const rawValue = e.target.value;
    const masked = maskCurrencyInput(rawValue);
    setDisplayValue(masked);
    
    // Pass the numeric value to parent
    const numericValue = parseCurrency(masked);
    onChange(numericValue);
  };

  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <Label htmlFor={id} className="text-slate-300">
          {label}
        </Label>
      )}
      <Input
        id={id}
        value={displayValue}
        onChange={handleChange}
        placeholder={placeholder}
        disabled={disabled}
        className={cn(
          "bg-slate-950 border-slate-700 text-white placeholder:text-slate-500 focus:border-cyan-500 transition-colors font-mono",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      />
    </div>
  );
}
