import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FileBarChart, PiggyBank, Receipt, HelpCircle, AlertCircle, CreditCard, TrendingUp, MessageCircle, FileText, Check, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { pipedriveService } from '@/services/pipedriveActivityService';
import { useToast } from '@/components/ui/use-toast';
import { whatsappService } from '@/services/whatsappService';

const REQUEST_TYPES = [
  { id: 'report', label: 'Relatório de Investimento', icon: FileBarChart, color: 'text-blue-600', bg: 'bg-blue-50' },
  { id: 'balance', label: 'Informar Saldo', icon: PiggyBank, color: 'text-green-600', bg: 'bg-green-50' },
  { id: 'card', label: 'Avaliação Cartão', icon: CreditCard, color: 'text-purple-600', bg: 'bg-purple-50' },
  { id: 'opportunity', label: 'Criar Oportunidade', icon: TrendingUp, color: 'text-amber-600', bg: 'bg-amber-50' },
  { id: 'history', label: 'Histórico Posição', icon: FileText, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { id: 'statement', label: 'Extrato Consolidado', icon: Receipt, color: 'text-cyan-600', bg: 'bg-cyan-50' },
  { id: 'doubt', label: 'Dúvida Geral', icon: HelpCircle, color: 'text-rose-600', bg: 'bg-rose-50' },
  { id: 'other', label: 'Outra Solicitação', icon: AlertCircle, color: 'text-slate-600', bg: 'bg-slate-50' },
];

export default function SolicitacoesRapidas() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [comment, setComment] = useState('');
  const [sendWhatsApp, setSendWhatsApp] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleOpen = (type) => {
    setSelectedRequest(type);
    setComment('');
  };

  const handleConfirm = async () => {
    if (!selectedRequest) return;
    setLoading(true);
    try {
      await pipedriveService.criarAtividadeSolicitacao(selectedRequest.label, {
        userId: user.id,
        descricao: selectedRequest.label,
        comentario: comment,
        sendWhatsApp
      });

      if (sendWhatsApp) {
         const message = `Olá, solicito: ${selectedRequest.label}. ${comment ? `\nComentário: ${comment}` : ''}`;
         whatsappService.openChat("5511999999999", message); // Número mock
      }

      toast({ 
        title: "Solicitação Enviada", 
        description: "Seu assessor foi notificado e a atividade criada na timeline.",
        className: "bg-green-600 text-white" 
      });
      setSelectedRequest(null);
    } catch (e) {
      console.error(e);
      toast({ title: "Erro", description: "Falha ao enviar solicitação.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Card className="w-full border-slate-200 shadow-sm bg-white">
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-1">
            <CardTitle className="text-lg font-bold text-[#0B2859]">SOLICITAÇÕES RÁPIDAS</CardTitle>
            <CardDescription>Envie solicitações diretas ao seu assessor com integração automática.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4 md:gap-6">
            {REQUEST_TYPES.map((type) => (
              <button
                key={type.id}
                onClick={() => handleOpen(type)}
                className={`
                  flex flex-col items-center justify-center gap-3 p-6 rounded-xl border border-transparent
                  transition-all duration-200 hover:-translate-y-1 hover:shadow-md
                  ${type.bg} hover:border-slate-200 w-full
                `}
              >
                <div className={`p-4 rounded-full bg-white shadow-sm ring-1 ring-black/5`}>
                  <type.icon className={`w-7 h-7 ${type.color}`} />
                </div>
                <span className="text-sm font-bold text-slate-700 text-center leading-tight">{type.label}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!selectedRequest} onOpenChange={(open) => !open && setSelectedRequest(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
               {selectedRequest?.icon && <selectedRequest.icon className={`w-5 h-5 ${selectedRequest.color}`} />}
               Confirmar Solicitação
            </DialogTitle>
            <DialogDescription>
              Enviaremos seu pedido de <strong>{selectedRequest?.label}</strong> diretamente para a mesa.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4 space-y-4">
             <div className="space-y-2">
                <Label className="text-xs font-bold uppercase text-slate-500">Comentário Adicional (Opcional)</Label>
                <Textarea 
                    value={comment} 
                    onChange={(e) => setComment(e.target.value)} 
                    placeholder="Detalhes adicionais..."
                    className="min-h-[100px] bg-slate-50 text-sm resize-none"
                />
             </div>
             <div className="flex items-center space-x-2 bg-green-50 p-3 rounded-lg border border-green-100">
                <Checkbox 
                  id="whatsapp" 
                  checked={sendWhatsApp}
                  onCheckedChange={setSendWhatsApp}
                  className="data-[state=checked]:bg-green-600 data-[state=checked]:border-green-600"
                />
                <Label htmlFor="whatsapp" className="cursor-pointer text-sm flex items-center gap-2 text-green-800 font-medium">
                  <MessageCircle className="w-4 h-4" />
                  Enviar cópia via WhatsApp
                </Label>
             </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedRequest(null)} disabled={loading}>Cancelar</Button>
            <Button onClick={handleConfirm} disabled={loading} className="bg-[#0B2859] text-white hover:bg-[#0f3460]">
              {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}