import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Upload, FileImage as ImageIcon } from 'lucide-react';

const LogoUpload = () => {
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [currentLogoUrl, setCurrentLogoUrl] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [settingsId, setSettingsId] = useState(null);

  useEffect(() => {
    fetchCurrentSettings();
  }, []);

  const fetchCurrentSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('company_settings')
        .select('*')
        .limit(1)
        .maybeSingle(); // Changed from single() to maybeSingle()

      if (error) throw error;

      if (data) {
        setCurrentLogoUrl(data.logo_url);
        setSettingsId(data.id);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
      handleUpload(file);
    }
  };

  const handleUpload = async (file) => {
    try {
      setUploading(true);

      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      // 1. Upload to Storage
      const { error: uploadError } = await supabase.storage
        .from('logos')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // 2. Get Public URL
      const { data: { publicUrl } } = supabase.storage
        .from('logos')
        .getPublicUrl(filePath);

      // 3. Update Database
      const updates = {
        logo_url: publicUrl,
        updated_at: new Date(),
      };

      let error;
      
      if (settingsId) {
        // Update existing record
        const { error: updateError } = await supabase
          .from('company_settings')
          .update(updates)
          .eq('id', settingsId);
        error = updateError;
      } else {
        // Insert new record
        const { data: newData, error: insertError } = await supabase
          .from('company_settings')
          .insert([updates])
          .select()
          .single();
        
        if (newData) setSettingsId(newData.id);
        error = insertError;
      }

      if (error) throw error;

      setCurrentLogoUrl(publicUrl);
      setPreviewUrl('');
      
      toast({
        title: "Logo atualizado com sucesso!",
        description: "A nova logo já deve estar visível no topo da página.",
        className: "bg-green-600 text-white"
      });

      // Force a small delay then reload to ensure TopBar updates
      setTimeout(() => {
        window.location.reload(); 
      }, 1500);

    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro no upload",
        description: error.message
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Logo da Empresa</CardTitle>
        <CardDescription>
          Atualize a logo exibida na barra superior da plataforma.
          Formatos recomendados: PNG ou SVG com fundo transparente.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        
        <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-200 rounded-lg bg-slate-50 dark:bg-slate-900/50 dark:border-slate-800">
          <div className="mb-4 relative h-20 w-auto min-w-[200px] flex items-center justify-center bg-[hsl(var(--vibrant-blue))] rounded-md p-4 shadow-sm">
            {previewUrl || currentLogoUrl ? (
              <img 
                src={previewUrl || currentLogoUrl} 
                alt="Current Logo" 
                className="h-full w-auto object-contain"
              />
            ) : (
              <span className="text-white/50 text-sm">Nenhuma logo definida</span>
            )}
          </div>
          
          <div className="w-full max-w-xs">
            <Label htmlFor="logo-upload" className="sr-only">Upload Logo</Label>
            <div className="relative">
              <Input
                id="logo-upload"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                disabled={uploading}
                className="hidden"
              />
              <Label 
                htmlFor="logo-upload"
                className={`flex items-center justify-center w-full px-4 py-2 text-sm font-medium text-white transition-colors rounded-md cursor-pointer ${uploading ? 'bg-slate-400 cursor-not-allowed' : 'bg-slate-900 hover:bg-slate-800'}`}
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Selecionar Nova Imagem
                  </>
                )}
              </Label>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Máximo 2MB. A imagem será redimensionada automaticamente na exibição.
          </p>
        </div>

        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-md flex gap-3 text-sm text-blue-700 dark:text-blue-300">
          <ImageIcon className="h-5 w-5 flex-shrink-0" />
          <div>
            <p className="font-semibold">Dica Visual</p>
            <p>Para melhor contraste, use uma logo branca ou clara, já que o fundo da barra superior é azul vibrante.</p>
          </div>
        </div>

      </CardContent>
    </Card>
  );
};

export default LogoUpload;