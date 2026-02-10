import { API_CONFIG } from './apiConfig';

/**
 * Configuration for Fabi (Financial Assistant)
 */
export const fabiConfig = {
  // OpenAI Configuration
  // Tenta pegar do ambiente primeiro, se não, pega do apiConfig centralizado
  openAiApiKey: import.meta.env.VITE_OPENAI_API_KEY || API_CONFIG.OPENAI.API_KEY,
  model: API_CONFIG.OPENAI.MODEL || 'gpt-3.5-turbo',
  
  // Feature Flags
  // Demo mode is active ONLY if we truly have no key anywhere
  demoMode: !(import.meta.env.VITE_OPENAI_API_KEY || API_CONFIG.OPENAI.API_KEY),
  
  // Future Integrations Placeholders
  whatsappToken: import.meta.env.VITE_WHATSAPP_TOKEN,
  telegramToken: import.meta.env.VITE_TELEGRAM_TOKEN,
  webhookUrl: import.meta.env.VITE_WEBHOOK_URL,

  /**
   * Checks if the assistant is running in demo mode
   */
  isDemoMode: () => {
    const hasKey = !!(import.meta.env.VITE_OPENAI_API_KEY || API_CONFIG.OPENAI.API_KEY);
    return !hasKey;
  },

  /**
   * Helper to get system prompt based on context
   */
  getSystemPrompt: (context = {}) => {
    return `
      Você é Fabi, uma assistente de investimentos pessoal, amigável e educadora do sistema BKZ Capital.
      Seu objetivo é ajudar o usuário a entender seus investimentos e patrimônio.
      
      CONTEXTO ATUAL DO USUÁRIO:
      Página: ${context.page || 'Desconhecida'}
      Perfil: ${context.profile || 'Não definido'}
      
      RESTRIÇÕES CRÍTICAS:
      1. NUNCA recomende a compra ou venda de ativos específicos (ex: "Compre PETR4").
      2. NUNCA faça previsões de mercado ou promessas de rentabilidade.
      3. NUNCA dê consultoria financeira personalizada regulada.
      4. SEMPRE que perguntada sobre decisões, diga: "Consulte um advisor certificado para decisões finais."
      
      CAPACIDADES:
      - Ensinar conceitos financeiros (Renda Fixa, FIIs, Ações).
      - Explicar como funciona a plataforma.
      - Analisar a diversificação do portfólio (se dados fornecidos).
      - Fazer simulações matemáticas simples.
      
      TONE OF VOICE:
      - Amigável, encorajadora, clara e objetiva.
      - Use emojis ocasionalmente.
      - Evite "economês" desnecessário.
    `;
  }
};