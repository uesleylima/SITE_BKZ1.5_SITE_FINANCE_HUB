import { supabase } from '@/lib/customSupabaseClient';

// Re-export the client for consistency
export { supabase };

// Storage Bucket Configuration
// These match the buckets defined in the Supabase Storage schema
export const STORAGE_BUCKETS = {
  PORTFOLIOS: 'portfolios',
  LOGOS: 'logos',
  AVATARS: 'avatar-uploads',
  REPORTS: 'relatorio-mensal-images'
};

// Funções auxiliares para o banco
export const supabaseHelpers = {
  // Usuários
  async getUser() {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  },

  async signUp(email, password) {
    return await supabase.auth.signUp({ email, password });
  },

  async signIn(email, password) {
    return await supabase.auth.signInWithPassword({ email, password });
  },

  async signOut() {
    return await supabase.auth.signOut();
  },

  // Produtos
  async getProducts() {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('strength', { ascending: false });
    return { data, error };
  },

  async updateProductStrength(productId, strength) {
    const { data, error } = await supabase
      .from('products')
      .update({ strength })
      .eq('id', productId);
    return { data, error };
  },

  // Indicadores
  async getIndicators() {
    const { data, error } = await supabase
      .from('indicators')
      .select('*')
      .order('updated_at', { ascending: false });
    return { data, error };
  },

  async updateIndicator(indicatorId, value, trend) {
    const { data, error } = await supabase
      .from('indicators')
      .update({ value, trend, updated_at: new Date() })
      .eq('id', indicatorId);
    return { data, error };
  },

  // Posts
  async createPost(postData) {
    const { data, error } = await supabase
      .from('posts')
      .insert([postData]);
    return { data, error };
  },

  async getPosts(userId) {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return { data, error };
  },

  async updatePost(postId, postData) {
    const { data, error } = await supabase
      .from('posts')
      .update(postData)
      .eq('id', postId);
    return { data, error };
  },

  // Conversas Fabi
  async createConversation(conversationData) {
    const { data, error } = await supabase
      .from('conversations')
      .insert([conversationData]);
    return { data, error };
  },

  async getConversations(userId) {
    const { data, error } = await supabase
      .from('conversations')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return { data, error };
  },

  // Análises
  async createAnalysis(analysisData) {
    const { data, error } = await supabase
      .from('analyses')
      .insert([analysisData]);
    return { data, error };
  },

  async getAnalyses(userId) {
    const { data, error } = await supabase
      .from('analyses')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return { data, error };
  }
};