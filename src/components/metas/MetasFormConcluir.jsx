import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { metasService } from '@/services/metasService';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Trophy } from 'lucide-react';
import Confetti from 'react-confetti';

const MetasFormConcluir = ({ meta, open, onOpenChange, onSuccess }) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  if (!meta) return null;

  const handleConclude = async () => {
    setLoading(true);
    try {
      await metasService.completeMeta(meta.id);
      setShowConfetti(true);
      toast({ title: "Parabéns! Meta concluída!", className: "bg-green-600 text-white" });
      
      // Delay closing to show confetti/celebration
      setTimeout(() => {
        setShowConfetti(false);
        onSuccess();
        onOpenChange(false);
      }, 2500);
    } catch (error) {
      toast({ title: "Erro ao concluir", description: error.message, variant: "destructive" });
      setLoading(false);
    }
  };

  return (
    <>
      {showConfetti && <Confetti numberOfPieces={200} recycle={false} />}
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[400px] text-center">
          <DialogHeader>
            <div className="mx-auto w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
               <Trophy className="w-8 h-8 text-yellow-600" />
            </div>
            <DialogTitle className="text-center text-xl">Concluir Meta?</DialogTitle>
            <DialogDescription className="text-center">
               Tem certeza que deseja marcar <strong>"{meta.titulo}"</strong> como concluída? Isso moverá a meta para seu histórico de conquistas.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mt-6 sm:justify-center gap-2">
             <Button variant="outline" onClick={() => onOpenChange(false)}>Ainda não</Button>
             <Button onClick={handleConclude} disabled={loading} className="bg-green-600 hover:bg-green-700 text-white font-bold">
                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Sim, Concluir!
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default MetasFormConcluir;