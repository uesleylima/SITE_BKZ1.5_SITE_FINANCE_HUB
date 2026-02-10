// Configuração centralizada de APIs
// ATENÇÃO: Em produção, estas chaves devem ser movidas para variáveis de ambiente ou Edge Functions
// para evitar exposição no navegador. Para prototipagem rápida, mantemos aqui.

export const API_CONFIG = {
  OPENAI: {
    // A chave anterior excedeu a cota. Substitua 'sk-...' pela sua nova chave válida.
    // Se desejar usar variáveis de ambiente, altere para: import.meta.env.VITE_OPENAI_API_KEY
    API_KEY: import.meta.env.VITE_OPENAI_API_KEY || '', 
    BASE_URL: 'https://api.openai.com/v1',
    MODEL: 'gpt-3.5-turbo', 
    TEMPERATURE: 0.7,
    MAX_TOKENS: 1000
  },
  MARKETING: {
    PLATFORMS: ['LinkedIn', 'Twitter', 'Instagram', 'TikTok'],
    ANALYSIS_FOCUS: ['engagement', 'reach', 'tone', 'hashtags', 'call_to_action']
  }
};