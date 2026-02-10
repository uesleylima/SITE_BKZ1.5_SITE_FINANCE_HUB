import React from 'react';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';

export default function SliderScore({ value, onValueChange, min = 0, max = 100, step = 1, label }) {
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <Label className="text-xs font-medium text-slate-400 uppercase tracking-wider">{label}</Label>
        <span className="text-xs font-mono text-blue-400 font-bold">{value}</span>
      </div>
      <Slider
        defaultValue={[value]}
        max={max}
        step={step}
        className="[&_.bg-primary]:bg-blue-600 [&_.border-primary]:border-blue-600"
        onValueChange={(vals) => onValueChange(vals[0])}
      />
    </div>
  );
}