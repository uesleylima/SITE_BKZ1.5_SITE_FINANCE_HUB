import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Star, Send, ThumbsUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { clienteSafraService } from '@/services/clienteSafraService';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useToast } from '@/components/ui/use-toast';

export default function NPSFeedbackCompacto() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [hovered, setHovered] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) return;
    try {
      await clienteSafraService.sendNPS({
        user_id: user.id,
        rating,
        comment
      });
      setSubmitted(true);
      toast({ title: "Feedback enviado!", className: "bg-[#C5A059] text-white border-none" });
    } catch (e) {
      console.error(e);
    }
  };

  if (submitted) {
    return (
      <Card className="h-full bg-green-50 border-green-100 flex items-center justify-center p-8">
        <div className="text-center">
           <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
             <ThumbsUp className="w-8 h-8 text-green-600" />
           </div>
           <h3 className="font-bold text-green-800 text-lg">Obrigado pelo feedback!</h3>
           <p className="text-sm text-green-600 mt-2">Sua opinião é fundamental para nossa evolução.</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="h-full border-slate-200 shadow-sm bg-white flex flex-col">
      <CardHeader className="py-6 px-6 border-b border-slate-50">
        <CardTitle className="text-sm font-bold uppercase tracking-wide text-[#0B2859]">
          Avalie seu Atendimento
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
           <p className="text-sm text-slate-500">Como você avalia o atendimento do seu assessor nos últimos 30 dias?</p>
           <div className="flex justify-center gap-3 py-2">
             {[1, 2, 3, 4, 5].map((star) => (
               <button
                 key={star}
                 onMouseEnter={() => setHovered(star)}
                 onMouseLeave={() => setHovered(0)}
                 onClick={() => setRating(star)}
                 className="focus:outline-none transition-transform hover:scale-110 p-1"
               >
                 <Star 
                   className={`w-8 h-8 transition-colors ${
                     star <= (hovered || rating) 
                       ? 'fill-[#C5A059] text-[#C5A059]' 
                       : 'text-slate-200 hover:text-[#C5A059]/50'
                   }`} 
                 />
               </button>
             ))}
           </div>
        </div>
        
        <div className="space-y-2 flex-1">
           <Textarea 
             value={comment}
             onChange={(e) => setComment(e.target.value)}
             placeholder="Gostaria de deixar algum elogio ou sugestão de melhoria?"
             className="min-h-[100px] text-sm resize-none bg-slate-50"
           />
        </div>

        <Button 
          onClick={handleSubmit}
          disabled={rating === 0}
          className="w-full bg-[#0B2859] hover:bg-[#0f3460] text-white"
        >
          <Send className="w-4 h-4 mr-2" />
          Enviar Avaliação
        </Button>
      </CardContent>
    </Card>
  );
}