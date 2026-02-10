import React from 'react';
import { Bell, ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const NotificationsWidget = ({ isCollapsed }) => {
  if (isCollapsed) {
     return (
        <div className="p-4 flex justify-center border-t border-white/10">
           <div className="relative">
              <Bell className="w-5 h-5 text-slate-400" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
           </div>
        </div>
     );
  }

  return (
    <div className="border-t border-white/10 bg-black/20 p-4">
      <div className="flex items-center justify-between mb-3">
         <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-slate-300" />
            <span className="text-xs font-bold text-slate-200 tracking-wider">NOTIFICAÇÕES</span>
         </div>
         <Badge variant="destructive" className="h-5 px-1.5 text-[10px]">3</Badge>
      </div>

      <div className="space-y-2 mb-3">
         <div className="flex gap-2 items-start p-2 rounded hover:bg-white/5 cursor-pointer transition-colors group">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
            <div>
               <p className="text-xs text-slate-200 group-hover:text-white line-clamp-2">
                  Seu relatório mensal de Julho já está disponível.
               </p>
               <span className="text-[10px] text-slate-500">Há 2 horas</span>
            </div>
         </div>
         <div className="flex gap-2 items-start p-2 rounded hover:bg-white/5 cursor-pointer transition-colors group">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
            <div>
               <p className="text-xs text-slate-200 group-hover:text-white line-clamp-2">
                  Meta "Reserva de Emergência" atingiu 80%.
               </p>
               <span className="text-[10px] text-slate-500">Ontem</span>
            </div>
         </div>
      </div>

      <Button variant="ghost" size="sm" className="w-full text-xs text-slate-400 hover:text-white h-8">
         Ver Todas <ChevronRight className="w-3 h-3 ml-1" />
      </Button>
    </div>
  );
};

export default NotificationsWidget;