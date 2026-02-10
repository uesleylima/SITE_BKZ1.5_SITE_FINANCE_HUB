
import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export default function OptionalDetailsBlock({ title, isOpen, onToggle, children, className }) {
  const [internalOpen, setInternalOpen] = useState(false);
  
  // Determine if the component is controlled or uncontrolled
  const isControlled = isOpen !== undefined && onToggle !== undefined;
  const show = isControlled ? isOpen : internalOpen;
  
  const handleToggle = () => {
    if (isControlled) {
      onToggle(!show);
    } else {
      setInternalOpen(!show);
    }
  };

  return (
    <div className={cn("border border-slate-700/50 rounded-lg bg-slate-800/20 overflow-hidden", className)}>
      <Button 
        variant="ghost" 
        onClick={handleToggle}
        className="w-full flex items-center justify-between p-3 h-auto hover:bg-slate-800/40 rounded-none"
      >
        <span className="text-sm font-medium text-slate-300">{title}</span>
        {show ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
      </Button>
      
      {show && (
        <div className="p-4 pt-0 border-t border-slate-700/50 bg-slate-900/20 animate-in slide-in-from-top-2">
          {children}
        </div>
      )}
    </div>
  );
}
