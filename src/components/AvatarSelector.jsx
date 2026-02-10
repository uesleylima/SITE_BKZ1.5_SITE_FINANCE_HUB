import React, { useState, useEffect, useRef } from 'react';
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger 
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Check, Upload, Loader2, User, Sparkles, Image as ImageIcon, Briefcase, Info, X, Save } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { personagensFinanceiros } from '@/data/personagensFinanceiros';
import { cn } from '@/lib/utils';
import { getInitials, AVATAR_BUCKET_NAME } from '@/utils/avatarGenerationService';

const AvatarSelector = ({ children, user, currentAvatar, onAvatarUpdate }) => {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('personagens');
  const [loading, setLoading] = useState(false);
  const [generatedAvatar, setGeneratedAvatar] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewImage, setPreviewImage] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null); // Hold file before upload
  
  const fileInputRef = useRef(null);
  const { toast } = useToast();

  useEffect(() => {
    if (open && user) {
      fetchGeneratedAvatar();
      // Auto-switch to "gerado" tab if the current avatar is of type 'gerado'
      if (currentAvatar?.tipo === 'gerado') {
          setActiveTab('gerado');
      } else if (currentAvatar?.tipo === 'custom') {
          setActiveTab('upload');
      }
    }
  }, [open, user, currentAvatar]);

  const fetchGeneratedAvatar = async () => {
    try {
      const { data, error } = await supabase
        .from('avatar_financeiro')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (!error && data) {
        setGeneratedAvatar(data);
      }
    } catch (err) {
      console.error("Error fetching generated avatar", err);
    }
  };

  const handleSaveSelection = async (payload) => {
    try {
      setLoading(true);
      const { error } = await supabase
        .from('avatar_personalizado')
        .upsert({
          user_id: user.id,
          selected_at: new Date(),
          ...payload
        }, { onConflict: 'user_id' });

      if (error) throw error;

      toast({
        title: "Avatar atualizado!",
        description: "Seu novo visual já está disponível no dashboard.",
        className: "bg-green-600 text-white"
      });

      if (onAvatarUpdate) onAvatarUpdate();
      setOpen(false);
    } catch (err) {
      console.error(err);
      toast({
        variant: "destructive",
        title: "Erro ao salvar",
        description: "Não foi possível atualizar seu avatar."
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCharacter = (personagem) => {
    // Save the AI generated URL as the chosen avatar
    handleSaveSelection({
      tipo: 'personagem',
      personagem_nome: personagem.nome,
      personagem_foto_url: personagem.avatar_url,
      foto_url: null,
      avatar_gerado_id: null
    });
  };

  const handleSelectGenerated = () => {
    if (!generatedAvatar) return;
    handleSaveSelection({
      tipo: 'gerado',
      avatar_gerado_id: generatedAvatar.id,
      personagem_nome: null,
      personagem_foto_url: null,
      foto_url: null
    });
  };

  const handleFileSelect = (event) => {
      const file = event.target.files?.[0];
      if (!file) return;

      // Validate
      if (file.size > 5 * 1024 * 1024) {
        toast({ variant: "destructive", title: "Arquivo muito grande", description: "Máximo 5MB permitido." });
        return;
      }
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        toast({ variant: "destructive", title: "Formato inválido", description: "Use JPG, PNG ou WebP." });
        return;
      }

      // Preview
      const objectUrl = URL.createObjectURL(file);
      setPreviewImage(objectUrl);
      setSelectedFile(file);
  };

  const handleConfirmUpload = async () => {
    if (!selectedFile) return;

    try {
      setLoading(true);
      setUploadProgress(10);

      // Compress/Resize (Simple canvas approach)
      const compressedFile = await compressImage(selectedFile);
      setUploadProgress(40);

      // Upload
      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      // Using the centralized bucket name
      const { error: uploadError } = await supabase.storage
        .from(AVATAR_BUCKET_NAME)
        .upload(fileName, compressedFile, { upsert: true });

      if (uploadError) throw uploadError;

      setUploadProgress(80);

      // Get URL
      const { data: { publicUrl } } = supabase.storage
        .from(AVATAR_BUCKET_NAME)
        .getPublicUrl(fileName);

      // Save
      await handleSaveSelection({
        tipo: 'custom',
        foto_url: publicUrl,
        personagem_nome: null,
        personagem_foto_url: null,
        avatar_gerado_id: null
      });

      setUploadProgress(100);
      setSelectedFile(null); // clear selection

    } catch (err) {
      console.error("Upload error:", err);
      toast({ variant: "destructive", title: "Erro no upload", description: err.message || "Erro ao enviar imagem." });
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };
  
  const handleCancelUpload = () => {
      setPreviewImage(null);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const compressImage = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const elem = document.createElement('canvas');
          const width = 400;
          const scaleFactor = width / img.width;
          const height = img.height * scaleFactor;
          
          elem.width = width;
          elem.height = height;
          
          const ctx = elem.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          
          ctx.canvas.toBlob((blob) => {
            resolve(new File([blob], file.name, {
              type: 'image/jpeg',
              lastModified: Date.now(),
            }));
          }, 'image/jpeg', 0.85);
        };
      };
    });
  };

  // Helper to determine active state visually
  const isSelected = (type, id = null) => {
    if (!currentAvatar) return false;
    if (currentAvatar.tipo !== type) return false;
    if (type === 'personagem') return currentAvatar.personagem_nome === id;
    if (type === 'gerado') return currentAvatar.avatar_gerado_id === id;
    return true; // custom
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || <Button variant="outline">Alterar Avatar</Button>}
      </DialogTrigger>
      <DialogContent className="max-w-5xl h-[85vh] flex flex-col p-0 gap-0 bg-white dark:bg-slate-950 overflow-hidden">
        <DialogHeader className="p-6 pb-2 shrink-0 border-b border-slate-100 dark:border-slate-800/50">
          <DialogTitle className="text-2xl flex items-center gap-2 font-bold">
            <User className="w-6 h-6 text-blue-600" />
            Escolha seu Avatar Financeiro
          </DialogTitle>
          <DialogDescription>
            Escolha uma personalidade que represente seus objetivos ou crie seu próprio estilo.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
          <div className="px-6 border-b border-slate-200 dark:border-slate-800 shrink-0 bg-slate-50/50 dark:bg-slate-900/50">
             <TabsList className="bg-transparent w-full justify-start gap-8 p-0 h-14">
                <TabsTrigger 
                  value="personagens" 
                  className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-0 h-full font-bold text-slate-500 data-[state=active]:text-blue-600 transition-all hover:text-slate-800"
                >
                  <Briefcase className="w-4 h-4 mr-2" />
                  Inspirações de Mercado
                </TabsTrigger>
                <TabsTrigger 
                  value="gerado" 
                  className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-0 h-full font-bold text-slate-500 data-[state=active]:text-blue-600 transition-all hover:text-slate-800"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Meu Avatar IA
                </TabsTrigger>
                <TabsTrigger 
                  value="upload" 
                  className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-0 h-full font-bold text-slate-500 data-[state=active]:text-blue-600 transition-all hover:text-slate-800"
                >
                  <ImageIcon className="w-4 h-4 mr-2" />
                  Minha Foto
                </TabsTrigger>
             </TabsList>
          </div>

          <div className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-950">
            
            {/* TAB 1: PERSONAGENS - Styled AI Avatars */}
            <TabsContent value="personagens" className="mt-0 h-full">
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
                 {personagensFinanceiros.map((p) => {
                    const active = isSelected('personagem', p.nome);
                    return (
                      <Card 
                        key={p.id} 
                        className={cn(
                          "group relative cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border-2 overflow-hidden flex flex-col h-full",
                          active ? "border-blue-600 ring-2 ring-blue-600 ring-offset-2 dark:ring-offset-slate-950" : "border-transparent hover:border-blue-200 dark:hover:border-slate-700 shadow-sm"
                        )}
                        onClick={() => handleSelectCharacter(p)}
                        role="button"
                        aria-label={`Selecionar avatar de ${p.nome}`}
                        tabIndex={0}
                      >
                         {/* Header Background Pattern */}
                         <div className="h-20 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-900 relative">
                            {/* Decorative Elements */}
                            <div className="absolute right-2 top-2">
                               <Badge variant="secondary" className="bg-white/80 dark:bg-black/50 backdrop-blur-sm text-[10px] font-normal border-0">
                                  {p.empresa}
                               </Badge>
                            </div>
                         </div>
                         
                         {/* Circular Avatar overlap */}
                         <div className="flex justify-center -mt-12 relative px-4">
                            <div className={cn(
                               "rounded-full p-1.5 bg-white dark:bg-slate-900 shadow-sm transition-transform duration-300 group-hover:scale-105",
                               active && "ring-2 ring-blue-600"
                            )}>
                               <Avatar className="w-24 h-24 border bg-slate-100">
                                  <AvatarImage 
                                    src={p.avatar_url} 
                                    alt={p.nome}
                                    className="object-cover"
                                    loading="lazy"
                                  />
                                  <AvatarFallback className="text-xl font-bold bg-indigo-100 text-indigo-700">
                                    {getInitials(p.nome)}
                                  </AvatarFallback>
                               </Avatar>
                            </div>
                            
                            {/* Selected Checkmark */}
                            {active && (
                              <div className="absolute bottom-1 right-[calc(50%-40px)] bg-blue-600 text-white p-1 rounded-full shadow-lg animate-in zoom-in border-2 border-white">
                                <Check className="w-3 h-3" />
                              </div>
                            )}
                         </div>

                         <CardContent className="p-4 pt-2 text-center flex-1 flex flex-col">
                            <h3 className="font-bold text-slate-900 dark:text-white leading-tight">{p.nome}</h3>
                            <p className="text-xs text-blue-600 font-medium mt-1 mb-3">{p.tipo_investidor}</p>
                            
                            <p className="text-xs text-slate-500 line-clamp-2 mb-4 flex-1">
                               {p.descricao}
                            </p>
                            
                            <div className="flex flex-wrap gap-1 justify-center mt-auto">
                               {p.caracteristicas.slice(0, 2).map((c, i) => (
                                  <span key={i} className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full text-slate-600 dark:text-slate-400">
                                     {c}
                                  </span>
                               ))}
                            </div>
                         </CardContent>
                      </Card>
                    );
                 })}
              </div>
            </TabsContent>

            {/* TAB 2: GERADO IA */}
            <TabsContent value="gerado" className="mt-0 h-full flex flex-col items-center justify-center">
               {generatedAvatar ? (
                 <div className="text-center max-w-md w-full animate-in fade-in zoom-in duration-300">
                    <div className="relative w-48 h-48 mx-auto mb-6">
                        <div className="w-full h-full rounded-full overflow-hidden border-8 border-blue-50 dark:border-blue-900/20 shadow-xl bg-white relative z-10">
                           <img 
                             src={`https://api.dicebear.com/9.x/bottts/svg?seed=${generatedAvatar.nome_avatar}`} 
                             alt="Avatar IA"
                             className="w-full h-full object-cover"
                           />
                        </div>
                        
                        {/* Decorative rings */}
                        <div className="absolute inset-0 rounded-full border border-blue-200 dark:border-blue-800 animate-ping opacity-20 z-0 scale-110"></div>
                        
                        {isSelected('gerado', generatedAvatar.id) && (
                           <div className="absolute bottom-2 right-2 bg-blue-600 text-white p-2 rounded-full shadow-lg border-2 border-white z-20">
                              <Check className="w-6 h-6" />
                           </div>
                        )}
                    </div>
                    
                    <h3 className="text-2xl font-bold mb-1">{generatedAvatar.nome_avatar}</h3>
                    <Badge className="mb-4 bg-blue-100 text-blue-700 hover:bg-blue-200 px-3 py-1 text-sm border-0">
                       {generatedAvatar.classificacao}
                    </Badge>
                    
                    <div className="bg-blue-50 dark:bg-blue-900/10 p-4 rounded-lg border border-blue-100 dark:border-blue-800 mb-8 text-left">
                       <p className="text-sm text-slate-600 dark:text-slate-400 flex gap-2">
                          <Info className="w-5 h-5 text-blue-500 shrink-0" />
                          Este avatar foi gerado exclusivamente para você com base no seu perfil de investidor e objetivos.
                       </p>
                    </div>

                    <Button 
                      size="lg" 
                      onClick={handleSelectGenerated}
                      disabled={loading || isSelected('gerado', generatedAvatar.id)}
                      className="w-full h-12 text-base shadow-lg shadow-blue-500/20"
                    >
                       {isSelected('gerado', generatedAvatar.id) ? 'Avatar Selecionado' : 'Usar este Avatar'}
                    </Button>
                 </div>
               ) : (
                 <div className="text-center p-12 bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 max-w-lg">
                    <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                       <Sparkles className="w-8 h-8 text-slate-400" />
                    </div>
                    <h3 className="text-xl font-medium text-slate-900 dark:text-white mb-2">Avatar IA Indisponível</h3>
                    <p className="text-slate-500 mb-8">
                       Complete a jornada "Entendendo Você" para que nossa IA possa gerar um avatar exclusivo baseado no seu perfil.
                    </p>
                    <Button variant="outline" onClick={() => setOpen(false)}>Voltar ao Dashboard</Button>
                 </div>
               )}
            </TabsContent>

            {/* TAB 3: UPLOAD */}
            <TabsContent value="upload" className="mt-0 h-full flex flex-col items-center justify-center">
               <div className="max-w-md w-full">
                  {!previewImage ? (
                      <div 
                        className={cn(
                           "border-2 border-dashed rounded-2xl p-12 text-center transition-all cursor-pointer relative overflow-hidden group border-slate-300 dark:border-slate-700 hover:border-blue-400 hover:bg-slate-50 dark:hover:bg-slate-900/50"
                        )}
                        onClick={() => fileInputRef.current?.click()}
                      >
                         <input 
                           type="file" 
                           ref={fileInputRef} 
                           className="hidden" 
                           accept="image/jpeg,image/png,image/webp"
                           onChange={handleFileSelect}
                         />
                         
                         <div className="space-y-4 py-4">
                            <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto transition-transform group-hover:scale-110">
                               <Upload className="w-10 h-10" />
                            </div>
                            <div>
                               <p className="text-xl font-semibold text-slate-700 dark:text-slate-200">📁 SELECIONAR FOTO</p>
                               <p className="text-sm text-slate-500 mt-2">JPG, PNG ou WebP (Max 5MB)</p>
                            </div>
                            <Button variant="secondary" className="mt-4 pointer-events-none">
                               Selecionar Arquivo
                            </Button>
                         </div>
                      </div>
                  ) : (
                      <div className="flex flex-col items-center animate-in zoom-in-95 duration-300">
                          <div className="relative w-64 h-64 mb-6">
                               <img src={previewImage} alt="Preview" className="w-full h-full object-cover rounded-full shadow-2xl border-4 border-white dark:border-slate-800" />
                               
                               {loading && (
                                  <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center text-white flex-col gap-2 backdrop-blur-sm">
                                     <Loader2 className="w-10 h-10 animate-spin" />
                                     <span className="font-bold text-lg">{uploadProgress}%</span>
                                  </div>
                               )}
                          </div>
                          
                          <div className="flex gap-4 w-full">
                              <Button 
                                variant="outline" 
                                className="flex-1 border-red-200 hover:bg-red-50 hover:text-red-600 text-red-500"
                                onClick={handleCancelUpload}
                                disabled={loading}
                              >
                                  <X className="w-4 h-4 mr-2"/> Cancelar
                              </Button>
                              <Button 
                                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                                onClick={handleConfirmUpload}
                                disabled={loading}
                              >
                                  {loading ? 'Enviando...' : '✅ Confirmar Upload'}
                              </Button>
                          </div>
                      </div>
                  )}
                  
                  {isSelected('custom') && !previewImage && (
                     <div className="mt-8 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg text-center animate-in slide-in-from-bottom-2">
                        <p className="text-sm font-medium text-green-700 dark:text-green-300 flex items-center justify-center gap-2">
                           <CheckCircle2 className="w-5 h-5" /> Você está usando uma foto personalizada.
                        </p>
                     </div>
                  )}
               </div>
            </TabsContent>

          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

// Local component helper
const CheckCircle2 = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

export default AvatarSelector;