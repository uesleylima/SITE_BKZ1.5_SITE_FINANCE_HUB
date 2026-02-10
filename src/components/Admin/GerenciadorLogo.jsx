import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Upload, Trash2, Image as ImageIcon, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { configuracoesService } from '@/services/configuracoesService';

export default function GerenciadorLogo() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [currentLogo, setCurrentLogo] = useState('');
  const [preview, setPreview] = useState(null);
  const [fileToUpload, setFileToUpload] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    carregarLogoAtual();
  }, []);

  const carregarLogoAtual = async () => {
    setLoading(true);
    try {
      const url = await configuracoesService.obterConfiguracao('logo_url');
      setCurrentLogo(url);
    } catch (error) {
      console.error("Erro ao carregar logo:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validações
    const validTypes = ['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!validTypes.includes(file.type)) {
      toast({ variant: "destructive", title: "Formato inválido", description: "Use PNG, JPG, SVG ou WEBP." });
      return;
    }

    if (file.size > maxSize) {
      toast({ variant: "destructive", title: "Arquivo muito grande", description: "O tamanho máximo é 5MB." });
      return;
    }

    setFileToUpload(file);
    
    // Preview
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
  };

  const handleUpload = async () => {
    if (!fileToUpload || !user) return;

    setUploading(true);
    try {
      const novaUrl = await configuracoesService.fazerUploadLogo(fileToUpload, user.id);
      setCurrentLogo(novaUrl);
      setFileToUpload(null);
      setPreview(null);
      
      toast({ 
        title: "Sucesso!", 
        description: "Logo atualizado. Pode levar alguns instantes para refletir em todas as telas.",
        className: "bg-green-600 text-white"
      });

      // Recarrega a página para garantir que o componente Logo.jsx atualize
      setTimeout(() => window.location.reload(), 1500);
    } catch (error) {
      console.error(error);
      toast({ variant: "destructive", title: "Erro", description: "Falha ao fazer upload. Verifique se você está logado como admin." });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Tem certeza que deseja remover o logo? O logo padrão do sistema será exibido.")) return;

    setUploading(true);
    try {
      await configuracoesService.deletarLogo(user.id);
      setCurrentLogo('');
      toast({ title: "Logo removido", description: "O sistema agora usa o logo padrão." });
      setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      toast({ variant: "destructive", title: "Erro", description: "Falha ao remover logo." });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-indigo-600" />
          Gerenciador de Logo
        </CardTitle>
        <CardDescription>
          Faça upload da identidade visual da sua empresa. Este logo substituirá o padrão "BKZ Capital" em todo o sistema.
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-8">
        {/* Seção 1: Logo Atual */}
        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
          <Label className="text-xs font-bold uppercase text-slate-500 mb-4 block">Logo Ativo no Sistema</Label>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="h-24 w-auto min-w-[200px] flex items-center justify-center bg-[#0B2859] rounded-lg p-4 shadow-sm border border-slate-300">
              {loading ? (
                <Loader2 className="w-6 h-6 animate-spin text-white" />
              ) : currentLogo ? (
                <img src={currentLogo} alt="Logo Atual" className="max-h-full max-w-full object-contain" />
              ) : (
                <span className="text-white/50 text-sm font-medium">Usando Logo Padrão (SVG)</span>
              )}
            </div>
            
            {currentLogo && (
              <div className="flex flex-col gap-2">
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 w-fit">
                  <CheckCircle className="w-3 h-3 mr-1" /> Customizado
                </Badge>
                <Button variant="destructive" size="sm" onClick={handleDelete} disabled={uploading}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Remover Logo Customizado
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Seção 2: Upload */}
        <div className="space-y-4">
          <Label className="text-sm font-bold text-slate-700">Atualizar Logo</Label>
          
          <div className="flex items-center justify-center w-full">
            <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-48 border-2 border-slate-300 border-dashed rounded-lg cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors">
              {preview ? (
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <img src={preview} alt="Preview" className="h-32 object-contain mb-2" />
                  <p className="text-xs text-slate-500">Clique para selecionar outro arquivo</p>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="w-8 h-8 mb-4 text-slate-400" />
                  <p className="mb-2 text-sm text-slate-500"><span className="font-semibold">Clique para upload</span> ou arraste e solte</p>
                  <p className="text-xs text-slate-500">SVG, PNG, JPG ou WEBP (Max. 5MB)</p>
                </div>
              )}
              <Input id="dropzone-file" type="file" className="hidden" onChange={handleFileChange} accept="image/*" />
            </label>
          </div>
        </div>

        {/* Informações */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
           <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 flex gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <div className="text-xs text-blue-800">
                <p className="font-bold mb-1">Recomendação de Design</p>
                <p>O topo do site tem fundo azul escuro (#0B2859). Utilize logos com texto branco ou cores claras para melhor contraste. O formato SVG é o ideal para nitidez.</p>
              </div>
           </div>
           {currentLogo && (
             <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <p className="text-xs font-bold text-slate-500 mb-1">URL Pública do Arquivo</p>
                <code className="text-[10px] text-slate-600 break-all">{currentLogo}</code>
             </div>
           )}
        </div>
      </CardContent>

      <CardFooter className="flex justify-end pt-4 border-t border-slate-100">
        <Button 
          onClick={handleUpload} 
          disabled={!fileToUpload || uploading}
          className="bg-indigo-600 hover:bg-indigo-700 text-white min-w-[150px]"
        >
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Processando...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 mr-2" />
              Fazer Upload
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}