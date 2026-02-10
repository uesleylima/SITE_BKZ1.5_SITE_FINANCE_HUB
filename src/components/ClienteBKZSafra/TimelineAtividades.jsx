import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Phone, Mail, Users, FileText, CheckCircle2, Clock, Calendar, ArrowRight, Loader2 } from 'lucide-react';
import { pipedriveService } from '@/services/pipedriveActivityService';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

export default function TimelineAtividades() {
  const { user } = useAuth();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Usando o método correto do serviço exportado
      const data = await pipedriveService.obterTodasAtividades(user.id);
      setActivities(data || []);
    } catch (e) {
      console.error("Erro ao carregar atividades:", e);
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (type) => {
    switch(type) {
      case 'meeting': return <Users className="w-4 h-4" />;
      case 'request': return <FileText className="w-4 h-4" />;
      case 'event': return <Calendar className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const filteredActivities = activeTab === 'all' 
    ? activities 
    : activities.filter(a => a.type === 'request' || a.type === 'meeting');

  return (
    <Card className="w-full border-slate-200 shadow-sm bg-white">
      <CardHeader className="pb-4 border-b border-slate-50 px-6 pt-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
           <CardTitle className="text-lg font-bold text-[#0B2859] flex items-center gap-2">
             <Clock className="w-5 h-5 text-[#C5A059]" />
             TIMELINE & ATIVIDADES
           </CardTitle>
           <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full md:w-auto">
              <TabsList className="grid w-full grid-cols-2 h-9 bg-slate-100 p-1">
                 <TabsTrigger value="all" className="text-xs font-medium">Todas as Atividades</TabsTrigger>
                 <TabsTrigger value="requested" className="text-xs font-medium">Minhas Solicitações</TabsTrigger>
              </TabsList>
           </Tabs>
        </div>
      </CardHeader>
      <CardContent className="pt-6 px-6 pb-6">
        <ScrollArea className="h-[500px] pr-4">
          <div className="relative border-l-2 border-slate-200 ml-4 space-y-8 pb-4 min-h-[100px]">
            {loading ? (
              <div className="p-4 ml-8 text-sm text-slate-500 flex items-center gap-2">
                 <Loader2 className="w-4 h-4 animate-spin" />
                 Sincronizando com Pipedrive...
              </div>
            ) : filteredActivities.length === 0 ? (
              <div className="p-6 ml-8 text-sm text-slate-500 bg-slate-50 rounded-lg border border-slate-100 text-center">
                Nenhuma atividade encontrada.
              </div>
            ) : (
              filteredActivities.map((activity, idx) => (
                <div key={idx} className="relative ml-8 group">
                  <span className={cn(
                    "absolute -left-[41px] top-6 flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-white transition-colors bg-white border-2",
                    activity.status === 'done' || activity.status === 'confirmed' ? 'border-green-500 text-green-500' : 'border-[#0B2859] text-[#0B2859]'
                  )}>
                    {(activity.status === 'done' || activity.status === 'confirmed') ? <CheckCircle2 className="w-3.5 h-3.5" /> : <div className="w-2 h-2 rounded-full bg-current" />}
                  </span>
                  
                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all hover:border-[#0B2859]/30">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-3">
                         <span className={cn(
                           "inline-flex items-center justify-center p-2 rounded-lg",
                           activity.type === 'meeting' ? "bg-blue-50 text-blue-700" :
                           activity.type === 'request' ? "bg-amber-50 text-amber-700" :
                           activity.type === 'event' ? "bg-purple-50 text-purple-700" : "bg-slate-100 text-slate-600"
                         )}>
                           {getIcon(activity.type)}
                         </span>
                         <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-0.5">
                                {activity.type === 'meeting' ? 'Reunião' : activity.type === 'request' ? 'Solicitação' : activity.type === 'event' ? 'Evento' : activity.type}
                            </span>
                            <h3 className="font-bold text-slate-800 text-base">{activity.title}</h3>
                         </div>
                      </div>
                      <time className="text-xs font-medium text-slate-400 bg-slate-50 px-2 py-1 rounded">
                        {format(new Date(activity.date), "dd MMM, HH:mm", { locale: ptBR })}
                      </time>
                    </div>
                    
                    {activity.description && (
                      <div className="mt-3 text-sm text-slate-600 bg-slate-50 p-3 rounded border border-slate-100">
                        {activity.description}
                      </div>
                    )}
                    
                    <div className="mt-4 flex items-center justify-between border-t border-slate-50 pt-3">
                       <span className={cn(
                          "text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide",
                          activity.status === 'agendado' || activity.status === 'pendente' ? "bg-yellow-100 text-yellow-800" :
                          activity.status === 'confirmado' ? "bg-green-100 text-green-800" :
                          "bg-slate-100 text-slate-600"
                       )}>
                          {activity.status}
                       </span>
                       
                       {activity.status === 'agendado' && activity.meta?.link && (
                          <a href={activity.meta.link} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-[#0B2859] hover:underline flex items-center gap-1 transition-colors hover:text-blue-700">
                             Entrar na Sala <ArrowRight className="w-3.5 h-3.5" />
                          </a>
                       )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}