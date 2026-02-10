import { supabase } from '@/lib/customSupabaseClient';
import { fabiService } from './fabiService';
import { socialMediaService } from './socialMediaService';

export const automationService = {
  // Agendar publicação automática
  async scheduleAutoPost(userId, topic, networks, scheduledTime) {
    try {
      // Gerar conteúdo com Fabi
      const content = await fabiService.generatePost(topic, networks[0]);

      // Salvar como agendado
      const { data, error } = await supabase
        .from('posts')
        .insert([
          {
            user_id: userId,
            title: topic,
            content: content,
            networks: networks,
            status: 'scheduled',
            scheduled_at: scheduledTime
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

  // Publicar posts agendados
  async publishScheduledPosts() {
    try {
      const now = new Date();

      // Buscar posts agendados para agora
      const { data: posts, error } = await supabase
        .from('posts')
        .select('*')
        .eq('status', 'scheduled')
        .lte('scheduled_at', now.toISOString());

      if (error) throw error;

      // Publicar cada post
      for (const post of posts) {
        await socialMediaService.publishToMultipleNetworks({
          user_id: post.user_id,
          content: post.content,
          networks: post.networks
        });

        // Atualizar status
        await supabase
          .from('posts')
          .update({
            status: 'published',
            published_at: now.toISOString()
          })
          .eq('id', post.id);
      }

      return posts.length;
    } catch (error) {
      console.error('Erro ao publicar posts agendados:', error);
      return 0;
    }
  },

  // Gerar análise automática diária
  async generateDailyAnalysis(userId) {
    try {
      const analysis = await fabiService.generateAnalysis(
        'Faça uma análise do mercado financeiro de hoje com recomendações de investimento'
      );

      const { data, error } = await supabase
        .from('analyses')
        .insert([
          {
            user_id: userId,
            title: 'Análise Diária',
            description: analysis,
            data: { date: new Date().toISOString() }
          }
        ])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao gerar análise diária:', error);
      return null;
    }
  },

  // Monitorar indicadores e atualizar força dos produtos
  async updateProductStrengthBasedOnIndicators() {
    try {
      // Buscar indicadores
      const { data: indicators } = await supabase
        .from('indicators')
        .select('*');

      // Buscar produtos
      const { data: products } = await supabase
        .from('products')
        .select('*');

      if (!indicators || !products) return false;

      // Calcular nova força baseado em indicadores
      for (const product of products) {
        let newStrength = 50; // Base

        // Lógica de cálculo (simplificada)
        const selic = indicators.find(i => i.code === 'SELIC');
        const ipca = indicators.find(i => i.code === 'IPCA');

        if (product.category === 'income' && selic) {
          // Renda Fixa: aumenta com SELIC alta
          newStrength = Math.min(100, 50 + (selic.value / 2));
        } else if (product.category === 'stocks' && ipca) {
          // Renda Variável: aumenta com IPCA baixa
          newStrength = Math.max(0, 50 + (10 - ipca.value));
        }

        // Atualizar força
        await supabase
          .from('products')
          .update({ strength: Math.round(newStrength) })
          .eq('id', product.id);
      }

      return true;
    } catch (error) {
      console.error('Erro ao atualizar força dos produtos:', error);
      return false;
    }
  }
};