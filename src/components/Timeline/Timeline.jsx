import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Loader2, Search, Filter } from 'lucide-react';
import ActivityItem from './ActivityItem';
import { activityService } from '@/services/activityService';
import { useAuth } from '@/contexts/SupabaseAuthContext';

export default function Timeline({ simplified = false, limit = 10 }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    type: 'todos',
    period: 'todos',
    search: ''
  });
  const { user } = useAuth();

  const loadActivities = async () => {
    setLoading(true);
    try {
      const { data } = await activityService.getActivities({
        limit,
        userId: user?.id,
        type: filters.type === 'todos' ? null : filters.type,
        period: filters.period,
        search: filters.search
      });
      setActivities(data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActivities();
    
    // Realtime subscription
    const subscription = activityService.subscribeToActivities((newActivity) => {
       // Simple optimisitic update: add to top
       setActivities(prev => [newActivity, ...prev].slice(0, limit));
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [filters, limit, user]);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{simplified ? 'Atividades Recentes' : 'Linha do Tempo Completa'}</CardTitle>
            <CardDescription>Histórico de ações e eventos do sistema</CardDescription>
          </div>
          {!simplified && (
             <Button variant="ghost" size="icon" onClick={loadActivities}>
               <Loader2 className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
             </Button>
          )}
        </div>
        
        {!simplified && (
          <div className="flex gap-2 mt-4">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-slate-400" />
              <Input 
                placeholder="Buscar atividades..." 
                className="pl-8" 
                value={filters.search}
                onChange={(e) => setFilters({...filters, search: e.target.value})}
              />
            </div>
            <Select 
                value={filters.type} 
                onValueChange={(val) => setFilters({...filters, type: val})}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os Tipos</SelectItem>
                <SelectItem value="jornada_criada">Jornadas</SelectItem>
                <SelectItem value="sincronizacao">Sync</SelectItem>
                <SelectItem value="erro">Erros</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </CardHeader>
      
      <CardContent className="flex-1 overflow-y-auto px-0 pt-0">
        {loading && activities.length === 0 ? (
          <div className="flex justify-center p-8">
            <Loader2 className="w-8 h-8 animate-spin text-slate-300" />
          </div>
        ) : activities.length > 0 ? (
          <div className="divide-y">
            {activities.map(activity => (
              <ActivityItem key={activity.id} activity={activity} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-slate-500">
            Nenhuma atividade encontrada.
          </div>
        )}
        
        {simplified && activities.length > 0 && (
          <div className="p-4 text-center border-t">
            <Button variant="link" className="text-xs" onClick={() => window.location.href = '/admin/relatorios'}>
              Ver histórico completo
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}