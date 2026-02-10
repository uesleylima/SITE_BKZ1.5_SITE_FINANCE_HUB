import React from 'react';
import { Menu, LayoutGrid, List, Map, Rocket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function TopbarGrid({ 
  sidebarOpen, 
  setSidebarOpen, 
  activeTab, 
  setActiveTab, 
  viewMode, 
  setViewMode 
}) {
  return (
    <div className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 fixed top-0 left-0 right-0 z-40 backdrop-blur-md bg-opacity-95">
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-slate-400 hover:text-white hover:bg-slate-800"
        >
           <Menu className="w-5 h-5" />
        </Button>
        
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-900/50">
             <Rocket className="w-5 h-5 text-white" />
          </div>
          <div className="hidden md:block">
             <h1 className="text-base font-bold text-slate-100 leading-none">Mesa de Operações</h1>
             <p className="text-[10px] text-slate-400 font-medium tracking-wide">DASHBOARD TRADER</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
         {/* Center Tabs */}
         <Tabs value={activeTab} onValueChange={setActiveTab} className="hidden md:block">
            <TabsList className="bg-slate-800 border border-slate-700">
               <TabsTrigger value="DAY_TRADE" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-slate-400 text-xs px-4">Day Trade</TabsTrigger>
               <TabsTrigger value="SWING_TRADE" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-slate-400 text-xs px-4">Swing</TabsTrigger>
               <TabsTrigger value="POSITION_TRADE" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-slate-400 text-xs px-4">Position</TabsTrigger>
            </TabsList>
         </Tabs>

         <div className="h-8 w-px bg-slate-800 mx-2 hidden md:block" />

         {/* View Toggles */}
         <div className="flex bg-slate-800 rounded-md p-1 border border-slate-700">
            <button 
              onClick={() => setViewMode('grid')}
              className={cn(
                "p-1.5 rounded transition-all",
                viewMode === 'grid' ? "bg-slate-700 text-blue-400 shadow-sm" : "text-slate-500 hover:text-slate-300"
              )}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={cn(
                "p-1.5 rounded transition-all",
                viewMode === 'list' ? "bg-slate-700 text-blue-400 shadow-sm" : "text-slate-500 hover:text-slate-300"
              )}
            >
              <List className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setViewMode('map')}
              className={cn(
                "p-1.5 rounded transition-all",
                viewMode === 'map' ? "bg-slate-700 text-blue-400 shadow-sm" : "text-slate-500 hover:text-slate-300"
              )}
            >
              <Map className="w-4 h-4" />
            </button>
         </div>
      </div>
    </div>
  );
}