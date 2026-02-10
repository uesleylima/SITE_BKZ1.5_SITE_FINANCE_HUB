
import React from 'react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export default function ToggleButton({ value, onChange, label, className }) {
  return (
    <div className={cn("flex items-center space-x-2", className)}>
      <Switch
        checked={value}
        onCheckedChange={onChange}
        className="data-[state=checked]:bg-cyan-600"
      />
      {label && <Label className="text-sm font-medium text-slate-300">{label}</Label>}
    </div>
  );
}
