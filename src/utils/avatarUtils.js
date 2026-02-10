import { supabase } from '@/lib/customSupabaseClient';
import { AVATAR_BUCKET_NAME } from '@/utils/avatarGenerationService';

export const getAvatarUrl = (avatarData, userEmail = '') => {
  if (!avatarData) {
    // Fallback to generic DiceBear if no custom avatar is set
    return `https://api.dicebear.com/9.x/avataaars/svg?seed=${userEmail || 'User'}`;
  }

  switch (avatarData.tipo) {
    case 'personagem':
      // The personaje choice now stores the direct AI URL in character_foto_url
      return avatarData.personagem_foto_url || `https://api.dicebear.com/9.x/notionists/svg?seed=${avatarData.personagem_nome}`;
      
    case 'gerado':
      // Using bottts for the "AI Generated" look
      if (avatarData.avatar_financeiro && avatarData.avatar_financeiro.nome_avatar) {
          return `https://api.dicebear.com/9.x/bottts/svg?seed=${avatarData.avatar_financeiro.nome_avatar}`;
      }
      return `https://api.dicebear.com/9.x/bottts/svg?seed=${avatarData.avatar_gerado_id || userEmail}`;
      
    case 'custom':
      // Handle both full URLs and storage paths
      if (avatarData.foto_url) {
        if (avatarData.foto_url.startsWith('http')) {
          return avatarData.foto_url;
        }
        // If it's a path, construct the public URL using the correct bucket
        const { data } = supabase.storage
          .from(AVATAR_BUCKET_NAME)
          .getPublicUrl(avatarData.foto_url);
        return data.publicUrl;
      }
      return `https://api.dicebear.com/9.x/avataaars/svg?seed=${userEmail}`;
      
    default:
      return `https://api.dicebear.com/9.x/avataaars/svg?seed=${userEmail}`;
  }
};