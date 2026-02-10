import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Star, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { clienteSafraService } from '@/services/clienteSafraService';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useToast } from '@/components/ui/use-toast';

export default function NPSFeedback() {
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
      toast({ title: "Obrigado pelo feedback!", className: "bg-[#C5A059] text-white border-none" });
    } catch (e) {
      console.error(e);
    }
  };

  if (submitted) {
    return (
      <Card className="h-full bg-[#0B2859] text-white border-none flex items-center justify-center">
        <div className="text-center p-6">
           <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
             <Send className="w-6 h-6 text-[#C5A059]" />
           </div>
           <h3 className="font-bold text-lg">Feedback Enviado</h3>
           <p className="text-sm text-white/70 mt-2">Sua opinião ajuda a construir um serviço de excelência.</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="h-full border-none shadow-sm bg-gradient-to-br from-[#0B2859] to-[#16213E] text-white">
      <CardHeader>
        <CardTitle className="text-sm font-bold uppercase tracking-widest text-[#C5A059]">
          Avalie seu Assessor
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-center gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(0)}
              onClick={() => setRating(star)}
              className="transition-transform hover:scale-110 focus:outline-none"
            >
              <Star 
                className={`w-8 h-8 ${
                  star <= (hovered || rating) 
                    ? 'fill-[#C5A059] text-[#C5A059]' 
                    : 'text-white/30'
                }`} 
              />
            </button>
          ))}
        </div>
        
        <Textarea 
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Deixe um comentário (opcional)..."
          className="bg-white/10 border-white/20 text-white placeholder:text-white/40 min-h-[80px]"
        />

        <Button 
          onClick={handleSubmit}
          disabled={rating === 0}
          className="w-full bg-[#C5A059] hover:bg-[#b08d4b] text-[#0B2859] font-bold"
        >
          Enviar Avaliação
        </Button>
      </CardContent>
    </Card>
  );
}