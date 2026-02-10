import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Calendar as CalendarIcon, Video, Loader2, Clock, 
  BarChart2, DollarSign, Lightbulb, AlertTriangle, Phone, Mail, Paperclip, FileText, PenTool, Trash2
} from 'lucide-react';
import { pipedriveService } from '@/services/pipedriveActivityService';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useToast } from '@/components/ui/use-toast';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';

// Icon mapping for "Pipedrive Style" Bar
const ACTIVITY_TYPES = [
  { id: 'meeting', label: 'Reunião', icon: CalendarIcon },
  { id: 'evaluation', label: 'Avaliação', icon: BarChart2 },
  { id: 'investment', label: 'Aporte', icon: DollarSign },
  { id: 'opportunity', label: 'Oportunidade', icon: Lightbulb },
  { id: 'urgency', label: 'Urgência', icon: AlertTriangle },
  { id: 'call', label: 'Chamada', icon: Phone },
  { id: 'email', label: 'E-mail', icon: Mail },
  { id: 'file', label: 'Arquivo', icon: Paperclip },
  { id: 'document', label: 'Documento', icon: FileText },
  { id: 'note', label: 'Anotação', icon: PenTool },
];

const TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'
];

export default function AgendamentoReunioes() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [date, setDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState(null);
  const [activeType, setActiveType] = useState('meeting');
  const [loading, setLoading] = useState(false);
  const [upcoming, setUpcoming] = useState([]);

  // Form State
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState('60');
  const [contactPref, setContactPref] = useState('video');
  const [observation, setObservation] = useState('');

  useEffect(() => {
    if (user) loadUpcoming();
  }, [user]);

  const loadUpcoming = async () => {
    try {
      const data = await pipedriveService.obterAtividadesReuniao(user.id);
      setUpcoming(data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSchedule = async () => {
    if (!date || !selectedTime || !subject) {
       toast({ title: "Atenção", description: "Preencha a data, horário e assunto.", variant: "destructive" });
       return;
    }

    setLoading(true);
    try {
      const [hours, minutes] = selectedTime.split(':');
      const appointmentDate = new Date(date);
      appointmentDate.setHours(parseInt(hours), parseInt(minutes));

      await pipedriveService.criarAtividadeReuniao({
        userId: user.id,
        tipo_atividade: activeType,
        assunto: subject,
        data_inicio: appointmentDate.toISOString(),
        duracao_minutos: parseInt(duration),
        descricao: description,
        observacoes: observation,
        contact_preference: contactPref
      });

      toast({ 
        title: "Agendamento Realizado!", 
        description: `Link de ${contactPref === 'video' ? 'vídeo' : 'confirmação'} enviado para seu e-mail.`,
        className: "bg-green-600 text-white" 
      });

      // Reset form
      setSubject('');
      setDescription('');
      setObservation('');
      setSelectedTime(null);
      loadUpcoming();

    } catch (error) {
      console.error(error);
      toast({ title: "Erro ao agendar", description: "Tente novamente mais tarde.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 w-full">
      {/* HEADER & ICON BAR */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 w-full">
        <div className="flex items-center gap-2 mb-6">
           <div className="p-2 bg-blue-50 rounded text-blue-600">
             <CalendarIcon className="w-5 h-5" />
           </div>
           <div>
             <h2 className="text-lg font-bold text-[#0B2859] leading-none">AGENDAR REUNIÃO</h2>
             <p className="text-xs text-slate-500 mt-1">Sincronizado com Pipedrive Timeline</p>
           </div>
        </div>

        {/* Pipedrive-style Icon Bar - Full Width */}
        <div className="flex overflow-x-auto pb-4 gap-3 no-scrollbar w-full">
          {ACTIVITY_TYPES.map((type) => (
            <button
              key={type.id}
              onClick={() => setActiveType(type.id)}
              className={cn(
                "flex flex-col items-center justify-center min-w-[90px] p-3 rounded-lg border transition-all duration-200 flex-1",
                activeType === type.id 
                  ? "bg-[#0B2859] border-[#0B2859] text-white shadow-md transform -translate-y-1" 
                  : "bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100 hover:border-slate-300"
              )}
            >
              <type.icon className="w-6 h-6 mb-2" />
              <span className="text-xs font-semibold whitespace-nowrap">{type.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* MAIN SCHEDULING AREA - Full Width */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
        
        {/* SEÇÃO 2: CALENDÁRIO */}
        <Card className="lg:col-span-1 border-slate-200 shadow-sm bg-white">
           <CardContent className="p-6 flex justify-center h-full items-start">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                className="rounded-md border shadow-sm w-full"
                classNames={{
                   day_selected: "bg-[#0B2859] text-white hover:bg-[#0B2859] focus:bg-[#0B2859]",
                   day_today: "bg-slate-100 text-slate-900 font-bold",
                   root: "w-full",
                   head_cell: "w-full font-normal text-[0.8rem]",
                   cell: "h-9 w-9 text-center text-sm p-0 relative [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
                   day: "h-9 w-9 p-0 font-normal aria-selected:opacity-100 hover:bg-slate-100 rounded-md transition-colors",
                }}
              />
           </CardContent>
        </Card>

        {/* SEÇÃO 3: HORÁRIOS */}
        <Card className="lg:col-span-1 border-slate-200 shadow-sm bg-white">
           <CardContent className="p-6">
              <Label className="mb-4 block text-sm font-bold text-[#0B2859] uppercase tracking-wide">
                 Horários Disponíveis <span className="text-slate-400 font-normal ml-2">{date && format(date, 'dd/MM', { locale: ptBR })}</span>
              </Label>
              <div className="grid grid-cols-4 gap-3">
                 {TIME_SLOTS.map(time => (
                   <button
                     key={time}
                     onClick={() => setSelectedTime(time)}
                     className={cn(
                       "py-3 rounded-lg text-sm font-semibold transition-all border",
                       selectedTime === time 
                         ? "bg-[#0B2859] text-white border-[#0B2859] shadow-md" 
                         : "bg-white border-slate-200 text-slate-600 hover:bg-blue-50 hover:border-blue-200"
                     )}
                   >
                     {time}
                   </button>
                 ))}
              </div>
              <div className="mt-8 p-4 bg-yellow-50 border border-yellow-100 rounded-lg text-xs text-yellow-800 flex gap-2">
                 <Clock className="w-4 h-4 flex-shrink-0 mt-0.5" />
                 <p className="leading-relaxed">Horários sincronizados em tempo real com a agenda do assessor. Selecione um slot para reservar.</p>
              </div>
           </CardContent>
        </Card>

        {/* SEÇÃO 4: FORMULÁRIO */}
        <Card className="lg:col-span-1 border-slate-200 shadow-sm bg-white">
           <CardContent className="p-6 space-y-5">
              <div className="space-y-1.5">
                 <Label className="text-xs font-bold text-slate-500 uppercase">Assunto</Label>
                 <Input 
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Título da reunião..."
                    className="border-slate-200 focus:border-[#0B2859]"
                 />
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500 uppercase">Duração</Label>
                    <Select value={duration} onValueChange={setDuration}>
                       <SelectTrigger><SelectValue /></SelectTrigger>
                       <SelectContent>
                          <SelectItem value="30">30 min</SelectItem>
                          <SelectItem value="60">1 hora</SelectItem>
                          <SelectItem value="90">1h 30min</SelectItem>
                          <SelectItem value="120">2 horas</SelectItem>
                       </SelectContent>
                    </Select>
                 </div>
                 <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500 uppercase">Canal</Label>
                    <Select value={contactPref} onValueChange={setContactPref}>
                       <SelectTrigger><SelectValue /></SelectTrigger>
                       <SelectContent>
                          <SelectItem value="video">Videoconferência</SelectItem>
                          <SelectItem value="call">Telefone</SelectItem>
                          <SelectItem value="presencial">Presencial</SelectItem>
                       </SelectContent>
                    </Select>
                 </div>
              </div>

              <div className="space-y-1.5">
                 <Label className="text-xs font-bold text-slate-500 uppercase">Descrição</Label>
                 <Textarea 
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Detalhes adicionais..."
                    className="h-[100px] text-sm resize-none"
                 />
              </div>

              <div className="pt-2">
                 <Button 
                   onClick={handleSchedule} 
                   disabled={loading}
                   className="w-full bg-[#0B2859] hover:bg-[#0f3460] text-white font-bold h-12 shadow-lg shadow-blue-900/10"
                 >
                   {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Confirmar Agendamento"}
                 </Button>
              </div>
           </CardContent>
        </Card>

      </div>

      {/* SEÇÃO 5: PRÓXIMAS REUNIÕES */}
      {upcoming.length > 0 && (
        <Card className="border-slate-200 shadow-sm bg-white w-full">
           <CardContent className="p-6">
              <h3 className="text-sm font-bold text-[#0B2859] uppercase mb-4 border-b pb-2 flex justify-between items-center">
                <span>Próximas Atividades</span>
                <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded">Sincronizado Pipedrive</span>
              </h3>
              <div className="grid grid-cols-1 gap-3">
                 {upcoming.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-4 rounded-lg border border-slate-100 hover:border-slate-200 hover:bg-slate-50 transition-colors">
                       <div className="flex items-center gap-4">
                          <div className="bg-blue-100 p-2.5 rounded-full text-[#0B2859]">
                             <CalendarIcon className="w-5 h-5" />
                          </div>
                          <div>
                             <p className="font-bold text-slate-800 text-sm">{item.assunto}</p>
                             <div className="flex items-center gap-4 text-xs text-slate-500 mt-1">
                                <span className="flex items-center gap-1.5"><CalendarIcon className="w-3.5 h-3.5" /> {format(new Date(item.data_inicio), "dd 'de' MMMM", {locale: ptBR})}</span>
                                <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {format(new Date(item.data_inicio), "HH:mm")}</span>
                                {item.local && <span className="text-blue-600 font-medium ml-2 px-2 py-0.5 bg-blue-50 rounded">{item.local}</span>}
                             </div>
                          </div>
                       </div>
                       <Button variant="ghost" size="icon" className="text-slate-400 hover:text-red-500">
                          <Trash2 className="w-4 h-4" />
                       </Button>
                    </div>
                 ))}
              </div>
           </CardContent>
        </Card>
      )}
    </div>
  );
}