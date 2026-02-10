
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Mail, Check, X, Loader2, ArrowRight } from 'lucide-react';
import { metasService } from '@/services/metasService';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { formatBRL } from '@/utils/currency';
import { motion, AnimatePresence } from 'framer-motion';

export default function SugestoesEmailCard({ suggestions = [], onProcessed }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [processingId, setProcessingId] = useState(null);

  if (!suggestions || suggestions.length === 0) return null;

  const handleAccept = async (suggestion) => {
    setProcessingId(suggestion.id);
    try {
      const metaData = {
        user_id: user.id,
        titulo: suggestion.parsed_goal_name || 'Nova Meta via Email',
        valor_meta: Number(suggestion.parsed_value) || 0,
        prazo_meses: suggestion.parsed_deadline ? 
          Math.ceil((new Date(suggestion.parsed_deadline) - new Date()) / (1000 * 60 * 60 * 24 * 30)) : 12,
        descricao: suggestion.email_subject || 'Importado do email',
        status: 'active'
      };

      await metasService.acceptEmailSuggestion(suggestion.id, metaData);
      
      toast({
        title: "Sugestão aceita!",
        description: "A meta foi criada com sucesso a partir do email.",
        className: "bg-emerald-950 border-emerald-500 text-white"
      });
      
      if (onProcessed) onProcessed();
    } catch (error) {
      console.error(error);
      toast({ title: "Erro ao aceitar sugestão", variant: "destructive" });
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id) => {
    setProcessingId(id);
    try {
      await metasService.rejectEmailSuggestion(id);
      toast({ title: "Sugestão removida" });
      if (onProcessed) onProcessed();
    } catch (error) {
      console.error(error);
      toast({ title: "Erro ao rejeitar", variant: "destructive" });
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="mb-8">
      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
        <Mail className="w-4 h-4" /> Sugestões via Email
      </h3>
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence>
          {suggestions.map((suggestion) => (
            <motion.div
              key={suggestion.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              layout
            >
              <Card className="bg-gradient-to-br from-indigo-950/40 to-slate-900/60 border-indigo-500/30 overflow-hidden relative">
                <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-500/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
                <CardContent className="p-5">
                  <div className="flex justify-between items-start mb-3">
                    <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400">
                      <Mail className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] text-slate-500 bg-slate-900/50 px-2 py-1 rounded border border-slate-800">
                      Detectado Automático
                    </span>
                  </div>
                  
                  <h4 className="font-bold text-white mb-1 truncate" title={suggestion.parsed_goal_name}>
                    {suggestion.parsed_goal_name || "Meta Sugerida"}
                  </h4>
                  
                  <div className="flex items-center gap-2 mb-4 text-sm text-slate-400">
                    <span className="text-emerald-400 font-mono font-bold">
                      {formatBRL(suggestion.parsed_value)}
                    </span>
                    <span>•</span>
                    <span className="text-xs">
                      {suggestion.parsed_deadline ? new Date(suggestion.parsed_deadline).toLocaleDateString() : 'Sem data'}
                    </span>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <Button 
                      size="sm" 
                      onClick={() => handleAccept(suggestion)}
                      disabled={processingId === suggestion.id}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white h-8 text-xs"
                    >
                      {processingId === suggestion.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <><Check className="w-3 h-3 mr-1.5" /> Aceitar</>}
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleReject(suggestion.id)}
                      disabled={processingId === suggestion.id}
                      className="flex-1 border-slate-700 bg-slate-800/50 hover:bg-red-900/20 hover:text-red-400 hover:border-red-900/50 h-8 text-xs text-slate-400"
                    >
                      {processingId === suggestion.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <><X className="w-3 h-3 mr-1.5" /> Ignorar</>}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
