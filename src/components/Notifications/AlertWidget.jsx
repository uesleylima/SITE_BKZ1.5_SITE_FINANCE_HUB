import React from 'react';
import { AlertTriangle, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useNotifications } from '@/contexts/NotificationContext';

export default function AlertWidget() {
  const { alerts, unresolvedAlertCount, resolveAlert } = useNotifications();

  // If no alerts, don't show or show subtle
  if (unresolvedAlertCount === 0 && alerts.length === 0) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative text-amber-600 hover:text-amber-700 hover:bg-amber-50">
          <AlertTriangle className="h-5 w-5" />
          {unresolvedAlertCount > 0 && (
            <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-amber-500 text-[10px]">
              !
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel>
          Alertas do Sistema
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <ScrollArea className="h-[300px]">
          {alerts.length === 0 ? (
            <div className="p-4 text-center text-sm text-slate-500">
              Sistema operando normalmente.
            </div>
          ) : (
            alerts.map((alert) => (
              <div key={alert.id} className="p-3 border-b last:border-0 hover:bg-slate-50">
                <div className="flex items-start gap-3">
                   <div className={`mt-1 p-1 rounded-full ${alert.severity === 'critical' || alert.severity === 'high' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
                      <AlertTriangle className="w-4 h-4" />
                   </div>
                   <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium leading-none">{alert.title}</p>
                      <p className="text-xs text-slate-500">{alert.message}</p>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="h-6 text-xs mt-2 w-full"
                        onClick={() => resolveAlert(alert.id)}
                      >
                        <Check className="w-3 h-3 mr-1" /> Resolver
                      </Button>
                   </div>
                </div>
              </div>
            ))
          )}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}