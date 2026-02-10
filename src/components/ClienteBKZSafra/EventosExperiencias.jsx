import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Ticket, Star, Plane, Trophy, Utensils, Loader2 } from 'lucide-react';
import { pipedriveService } from '@/services/pipedriveActivityService';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useToast } from '@/components/ui/use-toast';

const EVENTS = [
  { id: 1, tipo: 'Fórmula 1', nome: 'GP São Paulo - Paddock Club', data: '2025-11-03', local: 'Interlagos, SP', icon: Trophy, image: 'https://images.unsplash.com/photo-1533561338096-7b83d7350369?auto=format&fit=crop&q=80&w=300&h=150' },
  { id: 2, tipo: 'Teatro', nome: 'O Fantasma da Ópera - VIP', data: '2025-06-15', local: 'Teatro Renault, SP', icon: Ticket, image: 'https://images.unsplash.com/photo-1503095392237-fc98950165dc?auto=format&fit=crop&q=80&w=300&h=150' },
  { id: 3, tipo: 'Gastronomia', nome: 'Jantar Harmonizado Fasano', data: '2025-05-20', local: 'Fasano, SP', icon: Utensils, image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=300&h=150' },
  { id: 4, tipo: 'Viagem', nome: 'Experiência Toscana - Safra', data: '2025-09-10', local: 'Toscana, IT', icon: Plane, image: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&q=80&w=300&h=150' },
];

export default function EventosExperiencias() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleInterest = async () => {
    if (!selectedEvent) return;
    setLoading(true);
    try {
      await pipedriveService.criarAtividadeEvento({
        userId: user.id,
        evento: selectedEvent
      });
      toast({ title: "Interesse Registrado!", description: "Nosso concierge entrará em contato em breve." });
      setSelectedEvent(null);
    } catch (e) {
      console.error(e);
      toast({ variant: "destructive", title: "Erro", description: "Tente novamente." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Card className="w-full border-slate-200 shadow-sm bg-white">
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-1">
             <CardTitle className="text-lg font-bold text-[#0B2859] flex items-center gap-2">
               <Star className="w-5 h-5 text-[#C5A059]" />
               EVENTOS & EXPERIÊNCIAS
             </CardTitle>
             <CardDescription>Acesso exclusivo a eventos premium e experiências curadas pelo Safra.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
             {EVENTS.map(evt => (
               <div key={evt.id} className="group relative rounded-xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-lg transition-all cursor-pointer h-full flex flex-col" onClick={() => setSelectedEvent(evt)}>
                  <div className="h-40 w-full bg-slate-100 relative overflow-hidden">
                     <img src={evt.image} alt={evt.nome} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                     <div className="absolute top-3 right-3">
                        <Badge className="bg-white/90 text-black backdrop-blur-sm shadow-sm hover:bg-white border-0 font-bold">{evt.tipo}</Badge>
                     </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between bg-white">
                     <div>
                        <h4 className="font-bold text-slate-800 text-base leading-tight mb-3 line-clamp-2 group-hover:text-[#0B2859] transition-colors">{evt.nome}</h4>
                        <div className="space-y-2 text-sm text-slate-500">
                            <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-slate-400" /> {new Date(evt.data).toLocaleDateString()}</div>
                            <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-slate-400" /> {evt.local}</div>
                        </div>
                     </div>
                  </div>
               </div>
             ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!selectedEvent} onOpenChange={(open) => !open && setSelectedEvent(null)}>
        <DialogContent>
           <DialogHeader>
              <DialogTitle>{selectedEvent?.nome}</DialogTitle>
              <DialogDescription>Detalhes da experiência exclusiva.</DialogDescription>
           </DialogHeader>
           
           <div className="space-y-4">
              <div className="rounded-lg overflow-hidden h-48 w-full bg-slate-100">
                 <img src={selectedEvent?.image} alt="" className="w-full h-full object-cover" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-500 uppercase">Data</span>
                    <p className="text-sm font-medium">{selectedEvent?.data}</p>
                 </div>
                 <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-500 uppercase">Local</span>
                    <p className="text-sm font-medium">{selectedEvent?.local}</p>
                 </div>
              </div>
              <p className="text-sm text-slate-600 bg-slate-50 p-4 rounded-lg border border-slate-100 leading-relaxed">
                 Ao demonstrar interesse, nosso time de concierge verificará a disponibilidade e entrará em contato para confirmar sua presença e detalhes adicionais.
              </p>
           </div>

           <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedEvent(null)}>Fechar</Button>
              <Button onClick={handleInterest} disabled={loading} className="bg-[#0B2859] text-white hover:bg-[#0f3460]">
                 {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Solicitar Acesso"}
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}