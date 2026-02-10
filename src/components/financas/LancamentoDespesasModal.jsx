
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CATEGORIAS_GASTOS } from '@/utils/financasConstants';
import { Mic, Image, Upload, Check } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

export default function LancamentoDespesasModal({ isOpen, onClose, onSave }) {
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [categoria, setCategoria] = useState('');
  const [isListening, setIsListening] = useState(false);

  const handleSubmit = () => {
    if (!descricao || !valor || !categoria) {
      toast({ title: "Preencha todos os campos", variant: "destructive" });
      return;
    }

    const valorNumerico = parseFloat(valor.replace('R$', '').replace('.', '').replace(',', '.'));
    
    onSave({ descricao, valor: valorNumerico, categoria });
    
    // Reset
    setDescricao('');
    setValor('');
    setCategoria('');
    onClose();
  };

  const handleMicClick = () => {
    setIsListening(true);
    // Simulate listening
    setTimeout(() => {
      setIsListening(false);
      setDescricao('Almoço Restaurante');
      setValor('45,00');
      toast({ title: "Voz reconhecida!", description: "Despesa preenchida automaticamente." });
    }, 2000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-white/10 text-white sm:max-w-md">
         <DialogHeader>
            <DialogTitle className="text-xl font-bold">Lançamento Inteligente</DialogTitle>
         </DialogHeader>
         
         <div className="grid gap-4 py-4">
            
            {/* AI Input Methods */}
            <div className="flex gap-2 mb-2">
               <Button 
                 variant="outline" 
                 className={`flex-1 border-dashed border-white/20 h-20 flex flex-col gap-2 ${isListening ? 'bg-rose-500/20 border-rose-500 animate-pulse' : 'hover:bg-white/5'}`}
                 onClick={handleMicClick}
               >
                  <Mic className="w-6 h-6 text-rose-400" />
                  <span className="text-xs text-slate-400">{isListening ? "Ouvindo..." : "Falar Despesa"}</span>
               </Button>
               <Button variant="outline" className="flex-1 border-dashed border-white/20 h-20 flex flex-col gap-2 hover:bg-white/5">
                  <Image className="w-6 h-6 text-blue-400" />
                  <span className="text-xs text-slate-400">Foto Nota</span>
               </Button>
            </div>

            <div className="space-y-3">
               <div>
                  <label className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1 block">Valor</label>
                  <div className="relative">
                     <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">R$</span>
                     <Input 
                       value={valor}
                       onChange={(e) => setValor(e.target.value)}
                       className="pl-10 text-lg font-bold bg-slate-950 border-white/10"
                       placeholder="0,00"
                     />
                  </div>
               </div>

               <div>
                  <label className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1 block">Descrição</label>
                  <Input 
                     value={descricao}
                     onChange={(e) => setDescricao(e.target.value)}
                     className="bg-slate-950 border-white/10"
                     placeholder="Ex: Mercado, Uber..."
                  />
               </div>

               <div>
                  <label className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1 block">Categoria</label>
                  <Select value={categoria} onValueChange={setCategoria}>
                      <SelectTrigger className="bg-slate-950 border-white/10">
                         <SelectValue placeholder="Selecione..." />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-900 border-white/10 text-white max-h-[200px]">
                         {Object.entries(CATEGORIAS_GASTOS).map(([key, cat]) => (
                            <SelectItem key={key} value={key}>{cat.nome}</SelectItem>
                         ))}
                      </SelectContent>
                  </Select>
               </div>
            </div>
         </div>

         <DialogFooter>
            <Button variant="ghost" onClick={onClose}>Cancelar</Button>
            <Button onClick={handleSubmit} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
               <Check className="w-4 h-4 mr-2" /> Salvar Lançamento
            </Button>
         </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
