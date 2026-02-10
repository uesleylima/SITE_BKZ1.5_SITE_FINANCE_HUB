
import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, Loader2, StopCircle } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/use-toast';
import { metasService } from '@/services/metasService';
import { useAuth } from '@/contexts/SupabaseAuthContext';

export default function CriarMetaPorVozButton({ onMetaCreated }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.lang = 'pt-BR';
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onresult = async (event) => {
        const transcript = event.results[0][0].transcript;
        handleVoiceResult(transcript);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        setIsRecording(false);
        setIsProcessing(false);
        toast({
          title: "Erro no reconhecimento",
          description: "Não foi possível entender o áudio. Tente novamente.",
          variant: "destructive"
        });
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };
    } else {
      console.warn("Speech Recognition API not supported in this browser.");
    }
  }, []);

  const handleVoiceResult = async (transcript) => {
    setIsRecording(false);
    setIsProcessing(true);

    try {
      const newMeta = await metasService.createMetaFromVoice(user.id, transcript);
      
      toast({
        title: "Meta criada por voz!",
        description: `Criamos "${newMeta.titulo}" com sucesso via comando de voz.`,
        className: "bg-emerald-950 border-emerald-500 text-white"
      });

      if (onMetaCreated) onMetaCreated(newMeta);

    } catch (error) {
      console.error(error);
      toast({
        title: "Erro ao criar meta",
        description: "Não foi possível processar seu comando de voz.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleRecording = () => {
    if (!recognitionRef.current) {
        toast({ title: "Navegador não suportado", description: "Use Chrome ou Edge para comandos de voz.", variant: "destructive" });
        return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      setIsRecording(true);
      recognitionRef.current.start();
      toast({ title: "Ouvindo...", description: "Diga algo como 'Comprar carro novo 50 mil em 2 anos'" });
    }
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button 
            variant="outline" 
            size="icon" 
            onClick={toggleRecording}
            disabled={isProcessing}
            className={cn(
              "rounded-full w-12 h-12 transition-all duration-300 relative overflow-hidden shadow-lg",
              isRecording 
                ? "bg-red-500/20 border-red-500 text-red-500 hover:bg-red-500/30 animate-pulse" 
                : "bg-slate-800/50 border-slate-700 text-slate-400 hover:text-white hover:bg-slate-700 hover:scale-110 active:scale-95"
            )}
          >
            {isProcessing ? (
              <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
            ) : isRecording ? (
              <StopCircle className="w-5 h-5" />
            ) : (
              <Mic className="w-5 h-5" />
            )}
            
            {/* Recording Ripple Effect */}
            {isRecording && (
              <span className="absolute inset-0 rounded-full animate-ping bg-red-500/30 opacity-75"></span>
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent className="bg-slate-900 border-slate-800 text-slate-300">
          <p className="text-xs font-bold">
            {isRecording ? 'Parar gravação' : 'Criar Meta por Voz'}
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
