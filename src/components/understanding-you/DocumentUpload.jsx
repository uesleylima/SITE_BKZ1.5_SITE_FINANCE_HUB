
import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Upload, X, FileText, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/use-toast';

export default function DocumentUpload({ 
  tipoDocumento, 
  label, 
  descricao, 
  documentos = [], 
  onUpload, 
  onDelete, 
  maxFiles = 5,
  maxSizeMB = 5 
}) {
  const fileInputRef = useRef(null);
  const { toast } = useToast();
  const [isUploading, setIsUploading] = React.useState(false);

  const filteredDocs = documentos.filter(d => d.tipo_documento === tipoDocumento);
  const isLimitReached = filteredDocs.length >= maxFiles;

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Local Validation
    if (file.size > maxSizeMB * 1024 * 1024) {
       toast({
         title: "Arquivo muito grande",
         description: `O tamanho máximo é ${maxSizeMB}MB.`,
         variant: "destructive"
       });
       return;
    }

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
       toast({
         title: "Formato inválido",
         description: "Apenas PDF, JPG e PNG são permitidos.",
         variant: "destructive"
       });
       return;
    }

    setIsUploading(true);
    try {
        await onUpload(file, tipoDocumento);
    } catch (error) {
        // Error handling done in parent/hook typically
    } finally {
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-start">
          <div className="space-y-1">
              <Label className="text-slate-200 text-sm font-medium">{label}</Label>
              {descricao && <p className="text-xs text-slate-400">{descricao}</p>}
          </div>
          <span className={cn("text-xs font-mono", isLimitReached ? "text-red-400" : "text-slate-500")}>
              {filteredDocs.length}/{maxFiles}
          </span>
      </div>

      <div className="space-y-2">
          {filteredDocs.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800 text-sm">
                  <div className="flex items-center gap-2 overflow-hidden">
                      <FileText className="w-4 h-4 text-cyan-500 flex-shrink-0" />
                      <span className="text-slate-300 truncate max-w-[200px]">{doc.nome_arquivo}</span>
                  </div>
                  <Button
                     size="icon"
                     variant="ghost"
                     className="h-6 w-6 text-slate-500 hover:text-red-400 hover:bg-red-950/20"
                     onClick={() => onDelete(doc.id, doc.caminho_arquivo)}
                  >
                      <X className="w-3 h-3" />
                  </Button>
              </div>
          ))}

          {!isLimitReached ? (
              <div 
                className={cn(
                    "border-2 border-dashed border-slate-800 rounded-lg p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all hover:bg-slate-900/50 hover:border-cyan-500/30 group",
                    isUploading && "opacity-50 pointer-events-none"
                )}
                onClick={() => fileInputRef.current?.click()}
              >
                  <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={handleFileChange}
                  />
                  {isUploading ? (
                      <Loader2 className="w-5 h-5 text-cyan-500 animate-spin" />
                  ) : (
                      <Upload className="w-5 h-5 text-slate-500 group-hover:text-cyan-400" />
                  )}
                  <span className="text-xs text-slate-500 group-hover:text-cyan-300">
                      {isUploading ? "Enviando..." : "Clique para selecionar arquivo"}
                  </span>
              </div>
          ) : (
             <div className="flex items-center gap-2 p-2 rounded bg-amber-900/20 border border-amber-900/40 text-amber-500 text-xs">
                 <AlertCircle className="w-3 h-3" />
                 Limite de arquivos atingido
             </div>
          )}
      </div>
    </div>
  );
}
