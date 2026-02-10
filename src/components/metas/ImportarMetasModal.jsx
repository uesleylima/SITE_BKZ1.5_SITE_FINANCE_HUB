
import React, { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Upload, FileJson, AlertCircle, Check, Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { metasService } from '@/services/metasService';
import { cn } from '@/lib/utils';

const ICON_MAP = {
  'Target': '🎯', 'Trophy': '🏆', 'Car': '🚗', 'Home': '🏠', 'Plane': '✈️', 'Rocket': '🚀', 
  'Diamond': '💎', 'Heart': '❤️', 'Briefcase': '💼', 'GraduationCap': '🎓', 'Piggy': '🐷', 'Shield': '🛡️'
};

export default function ImportarMetasModal({ open, onOpenChange, onSuccess }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file) => {
    setFile(file);
    setError(null);
    
    if (file.type !== "application/json") {
      setError("Por favor, envie apenas arquivos JSON.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target.result);
        let items = [];
        if (Array.isArray(json)) {
          items = json;
        } else if (typeof json === 'object') {
          items = [json]; // Single object wrapped in array
        } else {
          throw new Error("Formato inválido");
        }
        
        // Validate required fields
        const validItems = items.filter(item => item.titulo || item.nome);
        if (validItems.length === 0) {
            setError("O arquivo não contém metas válidas. Campos 'titulo' e 'valor_meta' são necessários.");
            setPreview([]);
            return;
        }
        
        setPreview(validItems);
      } catch (err) {
        setError("Erro ao ler JSON. Verifique a formatação.");
        setPreview([]);
      }
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (preview.length === 0) return;
    setLoading(true);

    try {
      let importedCount = 0;
      for (const meta of preview) {
        // Support legacy 'nome' field or standard 'titulo'
        const title = meta.titulo || meta.nome;
        const value = meta.valor_meta || meta.valor || 0;
        
        if (!title || !value) continue;
        
        await metasService.createMeta(user.id, {
          titulo: title,
          valor_meta: Number(value),
          prazo_meses: Number(meta.prazo_meses) || Number(meta.prazo) || 12,
          descricao: meta.descricao || 'Importado via JSON',
          categoria: meta.categoria || 'Geral',
          icone: meta.icone && ICON_MAP[meta.icone] ? meta.icone : 'Target' // Default to Target if invalid
        });
        importedCount++;
      }

      toast({
        title: "Importação concluída!",
        description: `${importedCount} metas foram importadas com sucesso.`,
        className: "bg-emerald-950 border-emerald-500 text-white"
      });
      
      onSuccess();
      onOpenChange(false);
      setFile(null);
      setPreview([]);

    } catch (err) {
      console.error(err);
      toast({ title: "Erro na importação", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] bg-slate-950 border-slate-800 text-slate-200">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-white">
            <Upload className="w-5 h-5 text-blue-500" /> Importar Metas
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Arraste um arquivo JSON com suas metas para importar em lote.
            <br/><span className="text-xs text-slate-500">Campos: titulo, valor_meta, prazo_meses, descricao, icone.</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div 
            className={cn(
              "border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer",
              dragActive ? "border-blue-500 bg-blue-500/10" : "border-slate-800 hover:border-slate-600 bg-slate-900/50",
              file ? "border-emerald-500/50 bg-emerald-500/5" : ""
            )}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              ref={fileInputRef}
              type="file" 
              className="hidden" 
              accept=".json"
              onChange={handleChange}
            />
            
            {file ? (
              <div className="flex flex-col items-center gap-2 text-emerald-400">
                <FileJson className="w-10 h-10" />
                <span className="font-medium text-sm">{file.name}</span>
                <span className="text-xs text-slate-500">{preview.length} metas encontradas</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 text-slate-500">
                <Upload className="w-10 h-10 mb-2 opacity-50" />
                <p className="font-medium text-sm">Clique ou arraste arquivo aqui</p>
                <p className="text-xs opacity-70">Suporta apenas .json</p>
              </div>
            )}
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-400 text-sm bg-red-950/20 p-3 rounded-lg border border-red-900/30">
              <AlertCircle className="w-4 h-4" /> {error}
            </div>
          )}

          {preview.length > 0 && !error && (
             <div className="max-h-40 overflow-y-auto bg-slate-900 p-3 rounded-lg border border-slate-800">
               <h4 className="text-xs font-bold text-slate-400 uppercase mb-2 sticky top-0 bg-slate-900 pb-2">Pré-visualização:</h4>
               <ul className="space-y-1">
                 {preview.slice(0, 5).map((item, i) => (
                   <li key={i} className="text-xs text-slate-300 flex justify-between items-center border-b border-slate-800 last:border-0 py-1">
                     <span className="flex items-center gap-2">
                       <span>{ICON_MAP[item.icone] || '🎯'}</span>
                       {item.titulo || item.nome || "Sem título"}
                     </span>
                     <span className="font-mono opacity-70">R$ {item.valor_meta || item.valor}</span>
                   </li>
                 ))}
                 {preview.length > 5 && (
                   <li className="text-xs text-slate-500 pt-1 text-center italic">+ {preview.length - 5} outras metas...</li>
                 )}
               </ul>
             </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button 
            onClick={handleImport} 
            disabled={!file || loading || !!error || preview.length === 0}
            className="bg-blue-600 hover:bg-blue-500 text-white"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Check className="w-4 h-4 mr-2" /> Importar {preview.length > 0 ? `(${preview.length})` : ''}</>}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
