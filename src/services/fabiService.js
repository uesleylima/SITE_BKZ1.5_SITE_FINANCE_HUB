import { API_CONFIG } from '../config/apiConfig';

export const fabiService = {
  async generateFabiResponse(userMessage, conversationHistory = []) {
    try {
      const apiKey = import.meta.env.VITE_OPENAI_API_KEY || API_CONFIG.OPENAI.API_KEY;
      
      if (!apiKey) {
        console.error('❌ Chave OpenAI não configurada');
        return this.getFallbackResponse(userMessage, 'missing_key');
      }

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo', 
          messages: [
            {
              role: 'system',
              content: `Você é a Fabi, uma copilote especializada em investimentos e educação financeira.
              
              Suas responsabilidades:
              - Ajudar usuários a entender conceitos de investimento
              - Analisar carteiras de investimento
              - Fornecer recomendações educacionais
              - Explicar riscos e oportunidades
              - Ser amigável e profissional
              
              Sempre responda em português brasileiro.
              Seja conciso mas informativo.
              Quando apropriado, faça perguntas para entender melhor a situação do usuário.`
            },
            ...conversationHistory,
            {
              role: 'user',
              content: userMessage
            }
          ],
          temperature: 0.7,
          max_tokens: 1000
        })
      });

      if (!response.ok) {
        if (response.status === 401) {
            return this.getFallbackResponse(userMessage, 'auth_error');
        }
        const errorData = await response.json();
        if (errorData.error?.code === 'insufficient_quota') {
           return this.getFallbackResponse(userMessage, 'quota');
        }
        return this.getFallbackResponse(userMessage);
      }

      const data = await response.json();
      return data.choices[0].message.content;
    } catch (error) {
      console.error('❌ Erro ao gerar resposta:', error);
      return this.getFallbackResponse(userMessage);
    }
  },

  // Análise de Oportunidades
  async analyzeOpportunities(opportunitiesText) {
    try {
      const apiKey = import.meta.env.VITE_OPENAI_API_KEY || API_CONFIG.OPENAI.API_KEY;
      if (!apiKey) return this.getFallbackAnalysisResult('missing_key');

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo', 
          messages: [
            { role: 'system', content: 'Você é um analista de investimentos. Analise as oportunidades e retorne JSON.' },
            { role: 'user', content: opportunitiesText }
          ],
          temperature: 0.7
        })
      });

      if (!response.ok) throw new Error('Erro na API');
      
      const data = await response.json();
      const content = data.choices[0].message.content;
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      
      return jsonMatch ? JSON.parse(jsonMatch[0]) : this.getFallbackAnalysisResult();
    } catch (error) {
      return this.getFallbackAnalysisResult();
    }
  },

  // Fallbacks
  getFallbackResponse(message, reason = 'generic') {
    if (reason === 'quota') {
        return `Olá! Parece que atingimos o limite de uso da nossa inteligência artificial no momento.`;
    }
    if (reason === 'missing_key' || reason === 'auth_error') {
        return `Olá! A chave de API da OpenAI não está configurada corretamente ou expirou.`;
    }
    return `Olá! Sou a Fabi. No momento, estou com dificuldades para processar sua pergunta.`;
  },

  getFallbackAnalysisResult(reason = 'generic') {
      return { 
          bestOpportunity: 'N/A', 
          overallRisk: 'Desconhecido', 
          returnPotential: 'Desconhecido', 
          summary: 'Análise indisponível no momento.' 
      };
  }
};