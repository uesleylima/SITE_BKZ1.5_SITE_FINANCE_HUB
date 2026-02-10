
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Upload, FileText, Trash2, Paperclip } from 'lucide-react';
import { irInteligenteService } from '@/services/irInteligente';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useToast } from '@/components/ui/use-toast';

export default function IrDocumentManager() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [docs, setDocs] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('outros');
  const taxYear = new Date().getFullYear(); 

  const fetchDocs = async () => {
    if (!user) return;
    try {
        const data = await irInteligenteService.getIrDocuments(user.id, taxYear);
        setDocs(data || []);
    } catch (e) {
        console.error(e);
        setDocs([]);
    }
  };

  useEffect(() => {
    if (user) fetchDocs();
  }, [user]);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
        // Need profile ID, fetching generically for now
        let profile = await irInteligenteService.getIrProfile(user.id, taxYear);
        if(!profile) {
             profile = await irInteligenteService.createIrProfile({ user_id: user.id, tax_year: taxYear });
        }

        await irInteligenteService.uploadIrDocument(file, {
            user_id: user.id,
            tax_year: taxYear,
            category: selectedCategory,
            profile_id: profile.id
        });
        toast({ title: "Sucesso", description: "Documento enviado." });
        fetchDocs();
    } catch (err) {
        console.error(err);
        toast({ variant: "destructive", title: "Erro", description: "Falha no upload." });
    } finally {
        setUploading(false);
    }
  };

  const handleDelete = async (doc) => {
    try {
        await irInteligenteService.deleteIrDocument(doc.id, doc.file_path);
        toast({ title: "Removido", description: "Documento apagado." });
        fetchDocs();
    } catch(e) {
        toast({ variant: "destructive", title: "Erro", description: "Falha ao apagar." });
    }
  };

  const categories = {
      renda: "Comprovantes de Renda",
      despesa_medica: "Despesas Médicas",
      despesa_educacao: "Educação",
      bens: "Bens e Imóveis",
      outros: "Outros Documentos"
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
            <Paperclip className="w-5 h-5 text-blue-400" /> Gestão de Documentos
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
                 <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger className="bg-slate-900 border-slate-700 text-white">
                        <SelectValue placeholder="Categoria" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-700 text-white">
                        <SelectItem value="renda">Renda</SelectItem>
                        <SelectItem value="despesa_medica">Médico</SelectItem>
                        <SelectItem value="despesa_educacao">Educação</SelectItem>
                        <SelectItem value="bens">Bens</SelectItem>
                        <SelectItem value="outros">Outros</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div className="flex-1 relative">
                <input 
                    type="file" 
                    id="file-upload" 
                    className="hidden" 
                    onChange={handleUpload}
                    accept=".pdf,.jpg,.png,.jpeg"
                    disabled={uploading}
                />
                <Button 
                    className="w-full bg-blue-600 hover:bg-blue-500"
                    onClick={() => document.getElementById('file-upload').click()}
                    disabled={uploading}
                >
                    {uploading ? 'Enviando...' : <><Upload className="w-4 h-4 mr-2" /> Upload Documento</>}
                </Button>
            </div>
        </div>

        <div className="space-y-2">
            {docs.length === 0 && <p className="text-slate-500 text-center py-4">Nenhum documento enviado.</p>}
            
            {docs.map(doc => (
                <div key={doc.id} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg border border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-800 rounded text-blue-400">
                            <FileText size={18} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-white truncate max-w-[200px]">{doc.file_name}</p>
                            <p className="text-xs text-slate-500">{categories[doc.category] || doc.category}</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                         <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-400 hover:bg-red-900/20" onClick={() => handleDelete(doc)}>
                            <Trash2 size={16} />
                        </Button>
                    </div>
                </div>
            ))}
        </div>
      </CardContent>
    </Card>
  );
}
