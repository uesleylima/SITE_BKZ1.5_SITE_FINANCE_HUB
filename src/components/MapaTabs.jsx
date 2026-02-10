import React from 'react';
import { 
  LayoutGrid, 
  List as ListIcon, 
  Thermometer, 
  LayoutDashboard, 
  Clock, 
  Bookmark, 
  ShieldAlert 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const TABS = [
  { id: 'cards', label: 'Lista', icon: ListIcon },
  { id: 'mapa', label: 'Mapa 2D', icon: LayoutGrid }, // Bubble chart
  { id: 'heatmap', label: 'Heatmap', icon: Thermometer },
  { id: 'treemap', label: 'Treemap', icon: LayoutDashboard },
  { id: 'timeline', label: 'Timeline', icon: Clock },
  { id: 'watchlist', label: 'Watchlist', icon: Bookmark },
  // Admin would be conditionally rendered
];

const MapaTabs = ({ activeTab, onTabChange, isAdmin = false }) => {
  return (
    <div className="flex items-center space-x-1 overflow-x-auto pb-1 custom-scrollbar w-full md:w-auto">
      <div className="flex p-1 bg-[#16213e] rounded-lg border border-[#0f3460]">
        {TABS.map((tab) => (
          <Button
            key={tab.id}
            variant="ghost"
            size="sm"
            onClick={() => onTabChange(tab.id)}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 h-8 text-xs font-medium rounded-md transition-all whitespace-nowrap",
              activeTab === tab.id 
                ? "bg-[#e94560] text-white shadow-sm" 
                : "text-slate-400 hover:text-white hover:bg-white/5"
            )}
          >
            <tab.icon className="w-3.5 h-3.5" />
            {tab.label}
          </Button>
        ))}
        
        {isAdmin && (
           <Button
            variant="ghost"
            size="sm"
            onClick={() => onTabChange('admin')}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 h-8 text-xs font-medium rounded-md transition-all whitespace-nowrap",
              activeTab === 'admin' 
                ? "bg-[#e94560] text-white shadow-sm" 
                : "text-slate-400 hover:text-white hover:bg-white/5"
            )}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Admin
          </Button>
        )}
      </div>
    </div>
  );
};

export default MapaTabs;