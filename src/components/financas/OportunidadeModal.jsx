
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ArrowRight, Lightbulb } from 'lucide-react';

export default function OportunidadeModal({ isOpen, onClose, data }) {
  if (!data) return null;

  const { title, message, action, details } = data;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg bg-slate-900 border-white/10 text-white animate-in zoom-in-95 duration-300">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-blue-500/20 rounded-xl border border-blue-500/30 text-blue-400">
                <Lightbulb className="w-6 h-6" />
            </div>
            <DialogTitle className="text-2xl font-bold tracking-tight">{title}</DialogTitle>
          </div>
          <DialogDescription className="text-slate-400 text-base leading-relaxed">
            {message}
          </DialogDescription>
        </DialogHeader>

        {details && (
          <div className="bg-slate-950/50 rounded-xl border border-white/5 p-4 my-4">
             <h4 className="text-xs font-bold text-slate-500 uppercase mb-2 tracking-wider">Detalhes</h4>
             <p className="text-sm text-slate-300">{details}</p>
          </div>
        )}

        <DialogFooter className="mt-4 flex flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose} className="border-white/10 text-slate-300 hover:bg-white/5">
            Fechar
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2 group">
            {action || "Explorar"}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
