import { supabase } from '@/lib/customSupabaseClient';

export const socialMediaService = {
  // Publicar no Instagram
  async publishToInstagram(postData) {
    try {
      // Buscar token do Instagram
      const { data: integration } = await supabase
        .from('integrations')
        .select('access_token')
        .eq('platform', 'instagram')
        .eq('user_id', postData.user_id)
        .single();

      if (!integration) {
        throw new Error('Instagram não está conectado');
      }

      // Chamar Instagram Graph API
      const response = await fetch(
        `https://graph.instagram.com/v18.0/me/media`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            image_url: postData.image_url,
            caption: postData.content,
            access_token: integration.access_token
          })
        }
      );

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erro ao publicar no Instagram:', error);
      return null;
    }
  },

  // Publicar no Twitter
  async publishToTwitter(postData) {
    try {
      // Buscar token do Twitter
      const { data: integration } = await supabase
        .from('integrations')
        .select('access_token')
        .eq('platform', 'twitter')
        .eq('user_id', postData.user_id)
        .single();

      if (!integration) {
        throw new Error('Twitter não está conectado');
      }

      // Chamar Twitter API v2
      const response = await fetch(
        'https://api.twitter.com/2/tweets',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${integration.access_token}`
          },
          body: JSON.stringify({
            text: postData.content
          })
        }
      );

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erro ao publicar no Twitter:', error);
      return null;
    }
  },

  // Publicar no TikTok (preparado para depois)
  async publishToTikTok(postData) {
    console.log('TikTok - Preparado para integração futura');
    return null;
  },

  // Publicar no LinkedIn (preparado para depois)
  async publishToLinkedIn(postData) {
    console.log('LinkedIn - Preparado para integração futura');
    return null;
  },

  // Publicar em múltiplas redes
  async publishToMultipleNetworks(postData) {
    const results = {};

    for (const network of postData.networks) {
      if (network === 'instagram') {
        results.instagram = await this.publishToInstagram(postData);
      } else if (network === 'twitter') {
        results.twitter = await this.publishToTwitter(postData);
      } else if (network === 'tiktok') {
        results.tiktok = await this.publishToTikTok(postData);
      } else if (network === 'linkedin') {
        results.linkedin = await this.publishToLinkedIn(postData);
      }
    }

    return results;
  },

  // Agendar post
  async schedulePost(postData) {
    try {
      const { data, error } = await supabase
        .from('posts')
        .insert([
          {
            user_id: postData.user_id,
            title: postData.title,
            content: postData.content,
            hashtags: postData.hashtags,
            image_url: postData.image_url,
            networks: postData.networks,
            status: 'scheduled',
            scheduled_at: postData.scheduled_at
          }
        ])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao agendar post:', error);
      return null;
    }
  },

  // Salvar como rascunho
  async saveDraft(postData) {
    try {
      const { data, error } = await supabase
        .from('posts')
        .insert([
          {
            user_id: postData.user_id,
            title: postData.title,
            content: postData.content,
            hashtags: postData.hashtags,
            image_url: postData.image_url,
            networks: postData.networks,
            status: 'draft'
          }
        ])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao salvar rascunho:', error);
      return null;
    }
  },

  // Buscar posts do usuário
  async getUserPosts(userId) {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao buscar posts:', error);
      return [];
    }
  }
};