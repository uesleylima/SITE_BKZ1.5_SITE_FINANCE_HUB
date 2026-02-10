import { supabase } from '@/lib/customSupabaseClient';
import { fabiConfig } from '@/config/fabi-config';

export const chatService = {
  /**
   * Load or create a session for the user
   */
  async loadSession(userId) {
    if (!userId) throw new Error("User ID required for chat session");

    const { data: sessions, error } = await supabase
      .from('chat_sessions')
      .select('*')
      .eq('user_id', userId)
      .eq('platform', 'Web')
      .order('updated_at', { ascending: false })
      .limit(1);

    if (error) throw error;

    if (sessions && sessions.length > 0) {
      return sessions[0];
    }

    return this.createSession(userId);
  },

  async createSession(userId) {
    if (!userId) throw new Error("User ID required to create session");

    const { data, error } = await supabase
      .from('chat_sessions')
      .insert({
        user_id: userId,
        platform: 'Web',
        title: 'Nova Conversa'
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Get history for a session
   */
  async getSessionHistory(sessionId) {
    if (!sessionId) return [];

    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data;
  },

  /**
   * Send message to backend (Edge Function) or Mock Logic
   */
  async sendMessage(userId, sessionId, content, context = {}) {
    if (!userId || !sessionId) throw new Error("Invalid parameters for sendMessage");

    // 1. Save User Message locally first for UI optimism
    const userMsg = {
      session_id: sessionId,
      role: 'user',
      content: content
    };
    
    const { error: saveError } = await supabase.from('chat_messages').insert(userMsg);
    if (saveError) {
        console.error("Failed to save user message:", saveError);
        // Continue anyway to try getting response, or throw? 
        // Throwing is safer to maintain consistency
        throw saveError;
    }

    // 2. Call Edge Function (or Mock)
    if (fabiConfig.isDemoMode()) {
      return this.mockResponse(sessionId, content);
    } 
    
    try {
        const { data, error } = await supabase.functions.invoke('fabi-chat', {
          body: { userId, sessionId, message: content, context }
        });
        
        if (error) throw error;
        return data; 
    } catch (err) {
        console.error("Edge function failed, falling back to mock/error response", err);
        return this.mockResponse(sessionId, content, true);
    }
  },

  /**
   * Internal Mock Logic for Demo Mode
   */
  async mockResponse(sessionId, userContent, isErrorFallback = false) {
    await new Promise(r => setTimeout(r, 1500));
    
    let responseText = "";
    const lowerContent = userContent.toLowerCase();

    if (isErrorFallback) {
      responseText = "Estou com dificuldades de conexão com a IA principal no momento. Tente novamente em alguns instantes.";
    } else if (lowerContent.includes('patrimônio') || lowerContent.includes('patrimonio')) {
      responseText = "Seu patrimônio é a soma de todos os seus ativos. Você pode cadastrar imóveis e veículos na aba 'Patrimônio'.";
    } else {
      responseText = "Entendi! Como posso ajudar com seus investimentos hoje?";
    }

    const { data } = await supabase.from('chat_messages').insert({
      session_id: sessionId,
      role: 'assistant',
      content: responseText
    }).select().single();

    return { response: responseText };
  }
};