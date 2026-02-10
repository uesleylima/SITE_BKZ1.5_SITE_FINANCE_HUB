
import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Upload, FileText, Trash2, CheckCircle2, AlertCircle, Loader2, File } from 'lucide-react';
import { useIrDocuments } from '@/hooks/useIrDocuments';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/use-toast';

const DOC_CATEGORIES = [
  { id: 'identification', label: 'Identificação', required: true },
  { id: 'income', label: 'Rendimentos', required: true },
  { id: 'investments', label: 'Investimentos', required: false },
  { id: 'deductions', label: 'Despesas/Deduções', required: false },
  { id: 'assets', label: 'Bens e Direitos', required: false },
  { id: 'additional', label: 'Outros', required: false },
];

export default function IrDocumentationStep() {
  const { documents, loadDocuments, uploadDocument, deleteDocument, loading, error } = useIrDocuments();
  const [activeCategory, setActiveCategory] = useState('identification');
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const handleFileDrop = async (e) => {
      e.preventDefault();
      const files = Array.from(e.dataTransfer ? e.dataTransfer.files : e.target.files);
      if (files.length > 0) {
          handleUpload(files[0]);
      }
  };

  const handleUpload = async (file) => {
      setUploading(true);
      const result = await uploadDocument(file, activeCategory);
      setUploading(false);

      if (result.success) {
          toast({
              title: "Arquivo enviado!",
              description: "Documento salvo com sucesso.",
              variant: "default",
              className: "bg-green-600 text-white border-none"
          });
      } else {
          toast({
              title: "Erro no envio",
              description: result.error,
              variant: "destructive"
          });
      }
  };

  const handleDelete = async (docId) => {
      if (confirm('Tem certeza que deseja excluir este documento?')) {
          const result = await deleteDocument(docId, activeCategory);
          if (result.success) {
             toast({ title: "Documento excluído" });
          } else {
             toast({ title: "Erro", description: result.error, variant: "destructive" });
          }
      }
  };

  const currentDocs = documents[activeCategory] || [];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         {/* Sidebar Categories */}
         <div className="space-y-2">
            {DOC_CATEGORIES.map(cat => {
                const count = (documents[cat.id] || []).length;
                return (
                    <button
                        key={cat.id}
                        onClick={() => setActiveCategory(cat.id)}
                        className={cn(
                            "w-full text-left px-4 py-3 rounded-lg flex justify-between items-center transition-all border",
                            activeCategory === cat.id 
                                ? "bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20" 
                                : "bg-slate-800/50 border-slate-700/50 text-slate-400 hover:bg-slate-800 hover:text-white"
                        )}
                    >
                        <span className="text-sm font-medium">{cat.label}</span>
                        {count > 0 && (
                            <Badge variant="secondary" className="bg-white/20 text-white border-none h-5 px-1.5 text-[10px]">
                                {count}
                            </Badge>
                        )}
                    </button>
                )
            })}
         </div>

         {/* Main Content */}
         <div className="md:col-span-3">
            <Card className="bg-slate-800/30 border-slate-700/50 p-6 min-h-[400px]">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h3 className="text-xl font-bold text-white mb-1">
                            {DOC_CATEGORIES.find(c => c.id === activeCategory)?.label}
                        </h3>
                        <p className="text-sm text-slate-400">
                            Envie os documentos comprobatórios para esta seção.
                        </p>
                    </div>
                </div>

                {/* Drop Zone */}
                <div 
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleFileDrop}
                    className="border-2 border-dashed border-slate-700 rounded-xl p-8 text-center bg-slate-900/20 hover:bg-slate-900/40 transition-colors cursor-pointer group mb-8 relative"
                >
                    {uploading && (
                        <div className="absolute inset-0 bg-slate-900/80 flex items-center justify-center rounded-xl z-10">
                            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                        </div>
                    )}
                    
                    <input 
                        type="file" 
                        id="file-upload" 
                        className="hidden" 
                        onChange={(e) => {
                            if(e.target.files?.length > 0) handleUpload(e.target.files[0]);
                        }}
                        disabled={uploading}
                    />
                    <label htmlFor="file-upload" className="cursor-pointer block w-full h-full">
                        <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                            <Upload className="text-blue-400 w-6 h-6" />
                        </div>
                        <h4 className="text-white font-medium mb-1">Clique ou arraste para enviar</h4>
                        <p className="text-xs text-slate-500">PDF, JPG, PNG até 10MB</p>
                    </label>
                </div>

                {/* File List */}
                <div className="space-y-3">
                    {loading && !uploading && documents.length === 0 ? (
                        <div className="flex justify-center py-8"><Loader2 className="animate-spin text-slate-500" /></div>
                    ) : currentDocs.length === 0 ? (
                        <div className="text-center py-8 text-slate-500">
                            <File className="w-8 h-8 mx-auto mb-2 opacity-20" />
                            <p className="text-sm">Nenhum documento enviado nesta categoria.</p>
                        </div>
                    ) : (
                        currentDocs.map(doc => (
                            <div key={doc.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-800 border border-slate-700 hover:border-slate-600 transition-colors">
                                <div className="flex items-center gap-3 overflow-hidden">
                                    <div className="w-10 h-10 rounded bg-blue-500/10 flex items-center justify-center text-blue-400 shrink-0">
                                        <FileText size={18} />
                                    </div>
                                    <div className="overflow-hidden min-w-0">
                                        <p className="text-sm text-white truncate pr-4" title={doc.file_name}>{doc.file_name}</p>
                                        <div className="flex items-center gap-2 text-[10px] text-slate-500">
                                            <span className="uppercase">{doc.file_type?.split('/')[1] || 'FILE'}</span>
                                            <span>•</span>
                                            <span>{(doc.file_size / 1024 / 1024).toFixed(2)} MB</span>
                                            <span>•</span>
                                            <span>{new Date(doc.created_at).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </div>
                                <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    onClick={() => handleDelete(doc.id)}
                                    className="text-slate-500 hover:text-red-400 hover:bg-red-500/10 shrink-0"
                                    disabled={loading}
                                >
                                    <Trash2 size={16} />
                                </Button>
                            </div>
                        ))
                    )}
                </div>
            </Card>
         </div>
      </div>
    </div>
  );
}
