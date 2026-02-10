import React, { useState, useEffect } from 'react';
import { X, Send, Zap, Instagram, Twitter, MessageCircle, Linkedin } from 'lucide-react';
import { fabiService } from '../../services/fabiService';
import { socialMediaService } from '../../services/socialMediaService';
import { supabaseHelpers } from '../../config/supabase';

export default function SimplePostModal({ isOpen, onClose, onSuccess }) {
  const [step, setStep] = useState(1); // 1: Escolher rede, 2: Escrever, 3: Gerar, 4: Publicar
  const [selectedNetworks, setSelectedNetworks] = useState([]);
  const [postContent, setPostContent] = useState('');
  const [generatedContent, setGeneratedContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [autoGenerate, setAutoGenerate] = useState(false);
  const [topic, setTopic] = useState('');
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    async function fetchUser() {
      const user = await supabaseHelpers.getUser();
      if (user) setUserId(user.id);
    }
    if (isOpen) fetchUser();
  }, [isOpen]);

  const networks = [
    { id: 'instagram', name: 'Instagram', icon: Instagram, color: 'from-pink-500 to-purple-500' },
    { id: 'twitter', name: 'Twitter', icon: Twitter, color: 'from-blue-400 to-blue-600' },
    { id: 'tiktok', name: 'TikTok', icon: MessageCircle, color: 'from-gray-900 to-black' },
    { id: 'linkedin', name: 'LinkedIn', icon: Linkedin, color: 'from-blue-600 to-blue-800' }
  ];

  const toggleNetwork = (networkId) => {
    setSelectedNetworks(prev =>
      prev.includes(networkId)
        ? prev.filter(id => id !== networkId)
        : [...prev, networkId]
    );
  };

  const handleGeneratePost = async () => {
    if (!topic.trim()) {
      alert('Digite um tema para gerar o post');
      return;
    }

    setLoading(true);
    try {
      // Gerar conteúdo com Fabi para a primeira rede selecionada como base
      // Idealmente gerariamos para todas, mas para simplificar o fluxo visual, geramos um texto base
      // ou se o usuário selecionou várias, podemos concatenar ou escolher uma prioridade.
      // Aqui vamos gerar para a primeira e usar como base.
      const baseNetwork = selectedNetworks[0] || 'instagram';
      const content = await fabiService.generatePost(topic, baseNetwork);
      
      setGeneratedContent(content);
      setStep(4); // Vai direto para edição/preview
    } catch (error) {
      console.error('Erro ao gerar post:', error);
      alert('Erro ao gerar post. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    if (!userId) {
      alert('Usuário não identificado.');
      return;
    }

    setLoading(true);
    try {
      // Publicar em todas as redes selecionadas
      const contentToPublish = postContent || generatedContent;
      
      const results = await socialMediaService.publishToMultipleNetworks({
        user_id: userId,
        content: contentToPublish,
        networks: selectedNetworks,
        // Mock image URL for demo purposes since we don't have an uploader here yet
        image_url: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&h=630&fit=crop'
      });

      console.log('Posts publicados:', results);
      alert('Posts publicados com sucesso! (Simulação)');
      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      console.error('Erro ao publicar:', error);
      alert('Erro ao publicar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-cyan-600 text-white p-6 flex items-center justify-between z-10">
          <div>
            <h2 className="text-2xl font-bold">Postar nas Redes</h2>
            <p className="text-blue-100 text-sm mt-1">Passo {step} de 4</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* STEP 1: Escolher Redes */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  Escolha as redes sociais
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {networks.map(network => {
                    const Icon = network.icon;
                    const isSelected = selectedNetworks.includes(network.id);
                    return (
                      <button
                        key={network.id}
                        onClick={() => toggleNetwork(network.id)}
                        className={`p-4 rounded-lg border-2 transition transform hover:scale-105 flex flex-col items-center justify-center ${
                          isSelected
                            ? `border-blue-600 bg-gradient-to-br ${network.color} text-white shadow-lg`
                            : 'border-gray-200 bg-gray-50 text-gray-900 hover:border-blue-400'
                        }`}
                      >
                        <Icon className="w-8 h-8 mb-2" />
                        <p className="font-semibold text-sm">{network.name}</p>
                        {isSelected && (
                          <p className="text-xs mt-1 opacity-90">✓ Selecionado</p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-900">
                  <strong>Dica:</strong> Você pode selecionar múltiplas redes e o post será adaptado para cada uma!
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={onClose}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-900 rounded-lg font-semibold hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => setStep(2)}
                  disabled={selectedNetworks.length === 0}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50"
                >
                  Próximo
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Escolher Método */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  Como você quer criar o post?
                </h3>
                
                {/* Opção 1: Escrever manualmente */}
                <div
                  onClick={() => {
                    setAutoGenerate(false);
                    setStep(4);
                  }}
                  className="p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition mb-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <MessageCircle className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-gray-900">Escrever Manualmente</p>
                      <p className="text-sm text-gray-600 mt-1">
                        Você escreve o conteúdo do post
                      </p>
                    </div>
                  </div>
                </div>

                {/* Opção 2: Gerar com Fabi */}
                <div
                  onClick={() => {
                    setAutoGenerate(true);
                    setStep(3);
                  }}
                  className="p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Zap className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-gray-900">Gerar com Fabi (IA)</p>
                      <p className="text-sm text-gray-600 mt-1">
                        Fabi cria o post automaticamente baseado em um tema
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-900 rounded-lg font-semibold hover:bg-gray-50 transition"
                >
                  Voltar
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Gerar com Fabi */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  Qual é o tema do post?
                </h3>
                <textarea
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Ex: Dicas de investimento em renda fixa, Análise do mercado de ações, etc..."
                  className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 resize-none"
                  rows={4}
                />
              </div>

              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-900">
                  <strong>Dica:</strong> Quanto mais específico o tema, melhor será o post gerado!
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(2)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-900 rounded-lg font-semibold hover:bg-gray-50 transition"
                >
                  Voltar
                </button>
                <button
                  onClick={handleGeneratePost}
                  disabled={loading || !topic.trim()}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4" />
                  {loading ? 'Gerando...' : 'Gerar com Fabi'}
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Escrever/Editar Post */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  {autoGenerate ? 'Edite o post gerado' : 'Escreva seu post'}
                </h3>
                
                {/* Abas por rede social */}
                {autoGenerate && selectedNetworks.length > 1 && (
                  <div className="flex gap-2 mb-4 border-b border-gray-200">
                    {selectedNetworks.map(network => (
                      <button
                        key={network}
                        className="px-4 py-2 font-semibold text-sm border-b-2 border-transparent hover:border-blue-600 transition"
                      >
                        {network.charAt(0).toUpperCase() + network.slice(1)}
                      </button>
                    ))}
                  </div>
                )}

                <textarea
                  value={postContent || generatedContent}
                  onChange={(e) => {
                    if (autoGenerate) setGeneratedContent(e.target.value);
                    else setPostContent(e.target.value);
                  }}
                  placeholder="Escreva seu post aqui..."
                  className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 resize-none font-mono text-sm"
                  rows={8}
                />
              </div>

              {/* Preview por rede */}
              <div>
                <h4 className="font-bold text-gray-900 mb-3">Preview</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedNetworks.map(network => {
                    const content = postContent || generatedContent;
                    const maxLength = network === 'twitter' ? 280 : 2200;
                    const isOverLimit = content.length > maxLength;

                    return (
                      <div
                        key={network}
                        className={`p-4 rounded-lg border-2 ${
                          isOverLimit ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-gray-50'
                        }`}
                      >
                        <p className="text-xs font-bold text-gray-600 mb-2 uppercase">
                          {network}
                        </p>
                        <p className="text-sm text-gray-900 mb-2 line-clamp-4 whitespace-pre-wrap">
                          {content}
                        </p>
                        <p className={`text-xs ${isOverLimit ? 'text-red-600 font-bold' : 'text-gray-600'}`}>
                          {content.length}/{maxLength} caracteres
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(2)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-900 rounded-lg font-semibold hover:bg-gray-50 transition"
                >
                  Voltar
                </button>
                <button
                  onClick={handlePublish}
                  disabled={loading || (!postContent.trim() && !generatedContent.trim())}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  {loading ? 'Publicando...' : 'Publicar Agora'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}