
import React from 'react';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export default function FormField({ label, children, className, hint, required }) {
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between">
        <Label className="text-xs font-medium text-slate-400">
          {label} {required && <span className="text-red-400">*</span>}
        </Label>
        {hint && <span className="text-[10px] text-slate-500">{hint}</span>}
      </div>
      {children}
    </div>
  );
}
