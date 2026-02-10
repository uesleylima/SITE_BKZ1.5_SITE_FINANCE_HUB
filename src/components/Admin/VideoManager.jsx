import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Save, Video, Youtube, ExternalLink, Trash2 } from 'lucide-react';

const VideoManager = ({ pageType, title, description, embedded = false }) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState({
    url: '',
    channel_name: '@LimaWesley'
  });

  useEffect(() => {
    fetchSettings();
  }, [pageType]);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const { data: result, error } = await supabase
        .from('video_settings')
        .select('*')
        .eq('page_type', pageType)
        .maybeSingle(); // Changed from .single() to .maybeSingle()

      if (error) throw error;

      if (result) {
        setData({
          url: result.video_url || '',
          channel_name: result.channel_name || '@LimaWesley'
        });
      }
    } catch (error) {
      console.error('Error fetching video settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const getEmbedUrl = (url) => {
    if (!url) return null;
    
    // Simple parser for YouTube IDs
    let videoId = null;
    if (url.includes('youtube.com/watch?v=')) {
      videoId = url.split('v=')[1]?.split('&')[0];
    } else if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1]?.split('?')[0];
    }

    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}`;
    }
    
    // If it's a channel or other URL, return as is if it seems valid for generic embed, 
    // or return null to avoid breaking iframe
    return null;
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('video_settings')
        .upsert({
          page_type: pageType,
          video_url: data.url,
          channel_name: data.channel_name,
          updated_at: new Date()
        }, { onConflict: 'page_type' });

      if (error) throw error;

      toast({
        title: 'Vídeo atualizado!',
        description: 'As configurações de vídeo foram salvas com sucesso.',
        className: 'bg-green-600 text-white'
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erro ao salvar',
        description: error.message
      });
    } finally {
      setSaving(false);
    }
  };

  const clearSettings = async () => {
    setData({ url: '', channel_name: '@LimaWesley' });
    // Optional: Immediately save the clear state or let user click save
  };

  if (loading) {
    return <div className="p-4 text-center text-slate-500"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>;
  }

  const embedUrl = getEmbedUrl(data.url);

  return (
    <Card className={`bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 ${embedded ? 'shadow-none border-0 bg-transparent' : ''}`}>
      {!embedded && (
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-red-100 dark:bg-red-900/20 rounded-lg text-red-600">
              <Youtube className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base">{title || 'Configuração de Vídeo'}</CardTitle>
              {description && <CardDescription>{description}</CardDescription>}
            </div>
          </div>
        </CardHeader>
      )}
      <CardContent className={embedded ? 'p-0' : ''}>
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>URL do YouTube</Label>
              <Input 
                placeholder="https://www.youtube.com/watch?v=..." 
                value={data.url}
                onChange={(e) => handleChange('url', e.target.value)}
                className="bg-white dark:bg-slate-900"
              />
              <p className="text-[10px] text-slate-500">Link direto do vídeo ou deixe em branco.</p>
            </div>
            <div className="space-y-2">
              <Label>Nome do Canal</Label>
              <Input 
                placeholder="@LimaWesley" 
                value={data.channel_name}
                onChange={(e) => handleChange('channel_name', e.target.value)}
                className="bg-white dark:bg-slate-900"
              />
            </div>
          </div>

          {embedUrl && (
            <div className="rounded-lg overflow-hidden aspect-video bg-black border border-slate-200 dark:border-slate-800">
              <iframe
                width="100%"
                height="100%"
                src={embedUrl}
                title="YouTube video player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
          )}

          <div className="flex gap-2 justify-end">
            <Button 
              variant="outline" 
              onClick={clearSettings}
              disabled={saving}
              className="text-slate-500"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Limpar
            </Button>
            {data.url && (
              <Button 
                variant="secondary"
                onClick={() => window.open(data.url, '_blank')}
                className="hidden sm:flex"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Preview
              </Button>
            )}
            <Button 
              onClick={saveSettings} 
              disabled={saving}
              className="bg-red-600 hover:bg-red-700 text-white min-w-[100px]"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Salvar
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default VideoManager;