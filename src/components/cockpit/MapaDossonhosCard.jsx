
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, Plane, Car, GraduationCap, TrendingUp, Target, Trophy, CheckCircle, 
  PauseCircle, Edit2, Share2, Smartphone, X, Upload, Loader2, Image as ImageIcon,
  Gem, Rocket, Heart, Briefcase, Brain, Lightbulb, Trash2, FileImage, AlertCircle,
  Sparkles, Camera
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { formatCurrency, formatPercentage } from '@/utils/formatters';
import { metasService } from '@/services/metasService';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';

const CATEGORY_IMAGES = {
  'Imóveis': 'https://images.unsplash.com/photo-1600596542815-27b5c0c8633e?auto=format&fit=crop&q=80',
  'Casa Própria': 'https://images.unsplash.com/photo-1600596542815-27b5c0c8633e?auto=format&fit=crop&q=80',
  'Viagem': 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&q=80',
  'Veículos': 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=80',
  'Carro': 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=80',
  'Educação': 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&q=80',
  'Saúde': 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&q=80',
  'Investimentos': 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&q=80',
  'Aposentadoria': 'https://images.unsplash.com/photo-1473186578169-2148f9606d13?auto=format&fit=crop&q=80',
  'default': 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80'
};

const CATEGORY_ICONS = {
  'Imóveis': Home,
  'Casa Própria': Home,
  'Viagem': Plane,
  'Veículos': Car,
  'Carro': Car,
  'Educação': GraduationCap,
  'Saúde': TrendingUp,
  'Investimentos': Target,
  'Aposentadoria': Trophy,
  'default': Target
};

// Internal Modal Components (Same as before, simplified for brevity in this response but kept in full file)
const WallpaperUploadModal = ({ isOpen, onClose, meta, onSave }) => {
  const [wallpaperFile, setWallpaperFile] = useState(null);
  const [wallpaperPreview, setWallpaperPreview] = useState(null);
  const [isUploadingWallpaper, setIsUploadingWallpaper] = useState(false);
  const [wallpaperError, setWallpaperError] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (wallpaperPreview && wallpaperPreview.startsWith('blob:')) {
        URL.revokeObjectURL(wallpaperPreview);
      }
    };
  }, [wallpaperPreview]);

  const handleFileSelect = (file) => {
    if (!file) return;
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      setWallpaperError('Formato inválido. Use JPG, PNG, WebP ou GIF.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setWallpaperError('Arquivo muito grande. Máximo de 5MB.');
      return;
    }
    setWallpaperError(null);
    setWallpaperFile(file);
    const objectUrl = URL.createObjectURL(file);
    setWallpaperPreview(objectUrl);
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    handleFileSelect(file);
  };

  const handleSaveWallpaper = async () => {
    if (!wallpaperFile) return;
    setIsUploadingWallpaper(true);
    setWallpaperError(null);

    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Usuário não autenticado');

        const sanitizedFileName = wallpaperFile.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const fileName = `${Date.now()}-${sanitizedFileName}`;
        const filePath = `wallpapers/${meta.id}/${fileName}`;
        const bucketName = 'meta-wallpapers'; 

        const { error: uploadError } = await supabase.storage
          .from(bucketName)
          .upload(filePath, wallpaperFile, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from(bucketName)
          .getPublicUrl(filePath);

        await onSave(meta.id, { imagem_url: publicUrl });
        
        setWallpaperFile(null);
        setWallpaperPreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        onClose();
        
    } catch (error) {
      console.error(error);
      let msg = "Erro ao enviar imagem. Tente novamente.";
      if (error.statusCode === "413") msg = "A imagem selecionada é muito grande.";
      setWallpaperError(msg);
    } finally {
      setIsUploadingWallpaper(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-950 border-slate-800 text-white sm:max-w-md overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            <ImageIcon className="w-5 h-5 text-cyan-400" />
            Personalizar Wallpaper
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-6 py-4">
          <div 
             className="relative group w-full h-64 border-2 border-dashed border-slate-700 hover:border-cyan-500/50 bg-slate-900/50 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all"
             onClick={() => fileInputRef.current?.click()}
          >
             {wallpaperPreview ? (
                <img src={wallpaperPreview} alt="Preview" className="w-full h-full object-cover rounded-xl opacity-80" />
             ) : (
                <div className="text-center p-6">
                   <Upload className="w-10 h-10 text-slate-500 mx-auto mb-3" />
                   <p className="text-sm text-slate-300">Clique para selecionar uma imagem</p>
                </div>
             )}
             <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileInputChange} />
          </div>
          {wallpaperError && <p className="text-red-400 text-sm bg-red-900/20 p-2 rounded border border-red-500/20">{wallpaperError}</p>}
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSaveWallpaper} disabled={!wallpaperFile || isUploadingWallpaper} className="bg-cyan-600 hover:bg-cyan-500 text-white">
            {isUploadingWallpaper ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Salvar Wallpaper'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default function MapaDossonhosCard({ meta, allMetas, selectedIndex, onSelectMeta, onMetasUpdated }) {
  const { toast } = useToast();
  const [activeModal, setActiveModal] = useState(null); 
  const [hovered, setHovered] = useState(false);

  if (!meta) return null;

  const Icon = CATEGORY_ICONS[meta.categoria] || CATEGORY_ICONS['default'];
  const imageUrl = meta.imagem_url || CATEGORY_IMAGES[meta.categoria] || CATEGORY_IMAGES['default'];
  
  const accumulatedValue = meta.valor_atual !== undefined ? Number(meta.valor_atual) : Number(meta.valor_acumulado || 0);
  const totalValue = Number(meta.valor_meta || 0);
  const progress = totalValue > 0 ? Math.min(100, (accumulatedValue / totalValue) * 100) : 0;
  const faltam = Math.max(0, totalValue - accumulatedValue);

  const handleShare = () => {
    const text = `🎯 Minha Meta: *${meta.titulo}*\n💰 Progresso: ${formatPercentage(progress)} (${formatCurrency(accumulatedValue)} de ${formatCurrency(totalValue)})\n🚀 Acompanhando pelo BKZ Capital`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleWallpaperClick = () => {
    setActiveModal('wallpaper');
  };

  const handleMetaUpdate = async (id, updates) => {
    try {
      const { error } = await metasService.updateMeta(id, updates);
      if (error) throw error;
      toast({ title: "Atualizado com sucesso!" });
      if (onMetasUpdated) onMetasUpdated();
      else window.location.reload(); 
    } catch (err) {
      toast({ title: "Erro ao atualizar", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <motion.div 
        key={meta.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full h-[600px] md:h-[700px] rounded-3xl overflow-hidden border border-slate-700 shadow-2xl group bg-slate-900"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Background Image with Blur & Vignette */}
        <div className="absolute inset-0 z-0">
          <motion.img 
            src={imageUrl} 
            alt={meta.titulo} 
            className="w-full h-full object-cover"
            animate={{ scale: hovered ? 1.05 : 1 }}
            transition={{ duration: 7, ease: "linear" }}
          />
          <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-[2px]" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-transparent" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-slate-900/30 to-slate-950/80" />
        </div>
        
        {/* Top Badges */}
        <div className="absolute top-0 left-0 right-0 p-8 z-10 flex justify-between items-start">
           <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="flex items-center gap-2 bg-emerald-500/20 backdrop-blur-md border border-emerald-500/30 px-4 py-1.5 rounded-full shadow-lg"
           >
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-bold text-emerald-100 uppercase tracking-wide">Mapa dos Sonhos</span>
           </motion.div>

           <motion.button 
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             transition={{ delay: 0.3 }}
             onClick={handleWallpaperClick}
             className="bg-black/40 hover:bg-black/60 backdrop-blur-md border border-white/10 p-2 rounded-full text-white transition-all hover:scale-110"
             title="Alterar imagem de fundo"
           >
              <Camera className="w-5 h-5" />
           </motion.button>
        </div>

        {/* Center/Bottom Content */}
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 z-20 flex flex-col justify-end h-full">
           
           <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="space-y-4 mb-8"
           >
              <div className="flex items-center gap-4 mb-2">
                 <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md border border-white/20 shadow-xl">
                   <Icon className="w-8 h-8 text-white" />
                 </div>
                 <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] leading-none">
                    {meta.titulo}
                 </h2>
              </div>
              <p className="text-lg text-slate-200 font-medium max-w-2xl drop-shadow-md leading-relaxed border-l-4 border-emerald-500 pl-4">
                 {meta.descricao || 'Defina seus objetivos e transforme sonhos em realidade.'}
              </p>
           </motion.div>

           <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl"
           >
              <div className="flex justify-between items-end mb-4">
                 <div>
                    <p className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-1">Acumulado</p>
                    <div className="flex items-baseline gap-2">
                       <span className="text-3xl md:text-4xl font-bold text-white">{formatCurrency(accumulatedValue)}</span>
                       <span className="text-slate-400 font-medium">de {formatCurrency(totalValue)}</span>
                    </div>
                 </div>
                 <div className="text-right">
                    <span className="text-3xl md:text-4xl font-bold text-emerald-400">{formatPercentage(progress)}</span>
                 </div>
              </div>

              <div className="relative h-4 bg-slate-800/50 rounded-full overflow-hidden mb-4 border border-white/5">
                 <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 1.5, ease: "easeOut", delay: 0.8 }}
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-emerald-600 to-teal-400 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.5)]"
                 >
                    <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite]" style={{ backgroundImage: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)', transform: 'skewX(-20deg)' }} />
                 </motion.div>
              </div>

              <div className="flex justify-between items-center text-sm">
                 <div className="flex items-center gap-2 text-slate-300">
                    <Target className="w-4 h-4 text-emerald-400" />
                    <span>Faltam <strong className="text-white">{formatCurrency(faltam)}</strong></span>
                 </div>
                 <div className="flex gap-2">
                    <Button size="sm" variant="ghost" className="text-white hover:bg-white/10 h-8" onClick={() => handleMetaUpdate(meta.id, {})}>
                       <Edit2 className="w-3.5 h-3.5 mr-1.5" /> Editar
                    </Button>
                    <Button size="sm" variant="ghost" className="text-white hover:bg-white/10 h-8" onClick={handleShare}>
                       <Share2 className="w-3.5 h-3.5 mr-1.5" /> Compartilhar
                    </Button>
                 </div>
              </div>
           </motion.div>

        </div>
        
        {/* Overlay hover effect */}
        <AnimatePresence>
          {hovered && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 z-30 flex items-center justify-center pointer-events-none"
            >
              <div className="bg-white/10 backdrop-blur-md px-6 py-3 rounded-full border border-white/20 shadow-2xl">
                <span className="text-white font-medium flex items-center gap-2">
                  <Edit2 className="w-4 h-4" /> Clique para gerenciar
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Other Metas Thumbnails */}
      {allMetas.length > 1 && (
         <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {allMetas.filter(m => m.id !== meta.id).map(other => (
               <div 
                  key={other.id}
                  onClick={() => onSelectMeta(other)}
                  className="relative h-24 rounded-xl overflow-hidden cursor-pointer group border border-slate-700 hover:border-emerald-500/50 transition-all"
               >
                  <img 
                    src={other.imagem_url || CATEGORY_IMAGES[other.categoria] || CATEGORY_IMAGES.default} 
                    alt={other.titulo}
                    className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2">
                     <p className="text-xs font-bold text-white truncate">{other.titulo}</p>
                     <div className="h-1 bg-slate-700 rounded-full mt-1 overflow-hidden">
                        <div 
                          className="h-full bg-emerald-500" 
                          style={{ width: `${Math.min(100, (Number(other.valor_atual || 0) / Number(other.valor_meta)) * 100)}%` }} 
                        />
                     </div>
                  </div>
               </div>
            ))}
         </div>
      )}

      {activeModal === 'wallpaper' && (
        <WallpaperUploadModal 
          isOpen={true} 
          onClose={() => setActiveModal(null)} 
          meta={meta}
          onSave={handleMetaUpdate}
        />
      )}
    </div>
  );
}
