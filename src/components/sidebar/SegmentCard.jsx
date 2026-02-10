import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import * as PopoverPrimitive from '@radix-ui/react-popover';

const SegmentCard = ({ 
  title, 
  phase, 
  icon: Icon, 
  count, 
  items = [], 
  path,
  color = "text-blue-500" 
}) => {
  const location = useLocation();
  const isActive = items.some(item => location.pathname.startsWith(item.path.split('?')[0])) || 
                   (path && location.pathname === path);

  const hasSubItems = items && items.length > 0;

  // Card Content Component
  const CardContent = () => (
    <div className={cn(
      "relative h-full flex flex-col justify-between p-3 rounded-xl border transition-all duration-200 group cursor-pointer overflow-hidden",
      isActive 
        ? "bg-white/10 border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.15)]" 
        : "bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/20 hover:shadow-lg hover:-translate-y-0.5"
    )}>
      {/* Background Gradient Effect */}
      <div className={cn(
        "absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-10 transition-opacity duration-500",
        isActive ? "from-blue-600 to-purple-600 opacity-20" : "from-white to-transparent"
      )} />

      {/* Top Section: Icon & Phase */}
      <div className="flex justify-between items-start relative z-10">
        <div className={cn(
          "p-2 rounded-lg transition-colors",
          isActive ? "bg-blue-500 text-white" : "bg-white/5 text-slate-400 group-hover:text-white group-hover:bg-white/10"
        )}>
          <Icon className="w-5 h-5" />
        </div>
        {count > 0 && (
          <span className="text-[10px] font-bold bg-black/40 text-slate-300 px-1.5 py-0.5 rounded-full border border-white/5">
            {count}
          </span>
        )}
      </div>

      {/* Bottom Section: Text */}
      <div className="mt-3 relative z-10">
        {phase && (
          <p className="text-[9px] font-bold tracking-widest text-slate-500 uppercase mb-0.5">
            {phase}
          </p>
        )}
        <h3 className={cn(
          "text-xs font-bold leading-tight transition-colors",
          isActive ? "text-white" : "text-slate-200 group-hover:text-white"
        )}>
          {title}
        </h3>
      </div>
      
      {/* Active Indicator Line */}
      {isActive && (
        <div className="absolute bottom-0 left-3 right-3 h-0.5 bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
      )}
    </div>
  );

  // If no sub-items, render as direct Link
  if (!hasSubItems) {
    return (
      <Link to={path || '#'}>
        <CardContent />
      </Link>
    );
  }

  // If sub-items exist, render with Popover/Menu
  return (
    <PopoverPrimitive.Root>
      <PopoverPrimitive.Trigger asChild>
        <button className="w-full h-full text-left outline-none">
          <CardContent />
        </button>
      </PopoverPrimitive.Trigger>
      
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content 
          side="right" 
          align="start" 
          sideOffset={10}
          className="z-50 w-56 rounded-xl border border-white/10 bg-[#0f172a] p-2 text-slate-200 shadow-2xl animate-in fade-in zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2"
        >
          <div className="px-2 py-1.5 border-b border-white/10 mb-1">
            <h4 className="font-bold text-sm text-white flex items-center gap-2">
              <Icon className="w-4 h-4 text-blue-400" />
              {title}
            </h4>
          </div>
          
          <div className="flex flex-col gap-0.5">
            {items.map((item, idx) => {
              const ItemIcon = item.icon || ChevronRight;
              const isItemActive = location.pathname === item.path.split('?')[0];
              
              return (
                <Link
                  key={idx}
                  to={item.path}
                  className={cn(
                    "flex items-center gap-2 px-2 py-2 text-xs font-medium rounded-lg transition-colors",
                    isItemActive 
                      ? "bg-blue-600 text-white" 
                      : "hover:bg-white/10 text-slate-300 hover:text-white"
                  )}
                >
                  <ItemIcon className={cn("w-3.5 h-3.5", isItemActive ? "text-white" : "text-slate-500")} />
                  {item.label}
                </Link>
              );
            })}
          </div>
          <PopoverPrimitive.Arrow className="fill-[#0f172a]" />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
};

export default SegmentCard;