import React, { useState } from 'react';
import { X, Send, Copy, Check, Instagram, MessageCircle, Music, Linkedin } from 'lucide-react';

export default function SocialMediaPostModal({ isOpen, onClose, topic }) {
  const [selectedNetworks, setSelectedNetworks] = useState([]);
  const [postContent, setPostContent] = useState('');
  const [hashtags, setHashtags] = useState('');
  const [savedAsDraft, setSavedAsDraft] = useState(false);
  const [copiedToClipboard, setCopiedToClipboard] = useState(false);

  // Mock data - será substituído na Fase 2
  const socialMediaData = {
    'Renda Fixa em Alta': {
      title: 'Renda Fixa em Alta',
      description: 'Juros altos (SELIC 15%) tornam Renda Fixa muito atrativa',
      image: 'https://images.unsplash.com/photo-1579621970563-ebec5855cfb3?w=1200&h=630&fit=crop',
      defaultContent: {
        instagram: `📈 RENDA FIXA EM ALTA! 📈\n\nCom SELIC em 15%, Renda Fixa está oferecendo rentabilidade MUITO atrativa! 💰\n\nVocê sabe a diferença entre:\n✓ Tesouro Direto (seguro)\n✓ CDB (maior rentabilidade)\n✓ Debêntures (prêmio de risco)\n\nDescubra qual é a melhor estratégia para você na Bussola do Investidor! 🧭\n\nLink na bio 👆`,
        tiktok: `Você sabe por que Renda Fixa está em ALTA? 📊\n\nSELIC em 15%! Isso significa que você ganha MUITO deixando dinheiro em Renda Fixa! 💰\n\nTesouro Direto? CDB? Qual escolher? 🤔\n\nDescubra na Bussola do Investidor! 🧭`,
        twitter: `🔥 RENDA FIXA EM ALTA! \n\nCom SELIC em 15%, Renda Fixa está oferecendo rentabilidade muito atrativa. \n\nTesouro Direto vs CDB: qual escolher? \n\nDescubra na Bussola do Investidor 🧭`,
        linkedin: `📊 RENDA FIXA EM ALTA - OPORTUNIDADE DO MOMENTO\n\nCom a SELIC em 15%, Renda Fixa está oferecendo rentabilidade muito atrativa para investidores.\n\nNeste momento, é importante entender as opções disponíveis:\n• Tesouro Direto - Segurança garantida pelo governo\n• CDB - Maior rentabilidade com risco de crédito\n• Debêntures - Prêmio de risco adequado\n\nDescubra qual é a melhor estratégia para seu portfólio na Bussola do Investidor.`
      },
      defaultHashtags: {
        instagram: '#RendaFixa #Investimento #Economia #FinançasPessoais #BussolaDoInvestidor #SELIC #Tesouro #CDB #Educação #Mercado',
        tiktok: '#Investimento #FinançasPessoais #Economia #RendaFixa #SELIC #Educação #Mercado #Dinheiro #Finanças',
        twitter: '#RendaFixa #Investimento #SELIC #Economia #Mercado #BussolaDoInvestidor',
        linkedin: '#RendaFixa #Investimento #Economia #Mercado #Finanças #Educação'
      },
      cta: 'Descubra mais na Bussola do Investidor'
    },
    'Câmbio Alto Preocupa': {
      title: 'Câmbio Alto Preocupa',
      description: 'Dólar em 5.72 afeta investimentos no exterior',
      image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&h=630&fit=crop',
      defaultContent: {
        instagram: `💱 CÂMBIO ALTO PREOCUPA! 💱\n\nDólar em R$ 5.72 é um nível ALTO! 📊\n\nIsso afeta:\n✓ Investimentos no exterior\n✓ Empresas exportadoras\n✓ Importações\n\nVocê sabe como proteger seu portfólio? 🛡️\n\nDescubra na Bussola do Investidor! 🧭`,
        tiktok: `Dólar em 5.72! Isso é ALTO! 📈\n\nVocê sabe como isso afeta seus investimentos? 🤔\n\nExterior fica mais caro... mas exportadores ganham! 💰\n\nEntenda melhor na Bussola do Investidor! 🧭`,
        twitter: `💱 CÂMBIO ALTO PREOCUPA\n\nDólar em R$ 5.72 afeta investimentos no exterior e encarece importações.\n\nComo proteger seu portfólio? \n\nDescubra na Bussola do Investidor 🧭`,
        linkedin: `💱 CÂMBIO ALTO - IMPACTO NO PORTFÓLIO\n\nCom o dólar em R$ 5.72, é importante entender como isso afeta seus investimentos.\n\nImpactos diretos:\n• Investimentos no exterior ficam mais caros\n• Empresas exportadoras se beneficiam\n• Importações encarecem\n\nEstratégias de proteção:\n• Diversificação internacional\n• Hedge cambial\n• Foco em exportadores\n\nDescubra como otimizar seu portfólio na Bussola do Investidor.`
      },
      defaultHashtags: {
        instagram: '#Câmbio #Dólar #Investimento #Economia #FinançasPessoais #BussolaDoInvestidor #Mercado #Exterior #Proteção',
        tiktok: '#Câmbio #Dólar #Investimento #Economia #FinançasPessoais #Mercado #Educação',
        twitter: '#Câmbio #Dólar #Investimento #Economia #Mercado #BussolaDoInvestidor',
        linkedin: '#Câmbio #Dólar #Investimento #Economia #Mercado #Finanças'
      },
      cta: 'Proteja seu portfólio na Bussola do Investidor'
    },
    'Inflação Controlada': {
      title: 'Inflação Controlada',
      description: 'Inflação em 4.50% abre espaço para investimentos',
      image: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf35f?w=1200&h=630&fit=crop',
      defaultContent: {
        instagram: `📉 INFLAÇÃO CONTROLADA! 📉\n\nIPCA em 4.50% é um SINAL POSITIVO! 📊\n\nIsso significa:\n✓ Seu poder de compra é preservado\n✓ Espaço para redução de juros\n✓ Oportunidades em Renda Variável\n\nVocê está preparado para aproveitar? 🚀\n\nDescubra na Bussola do Investidor! 🧭`,
        tiktok: `Inflação caindo! IPCA em 4.50%! 📉\n\nIsso é BOM para seus investimentos! 💰\n\nRenda Variável pode ganhar força... 📈\n\nEntenda melhor na Bussola do Investidor! 🧭`,
        twitter: `📉 INFLAÇÃO CONTROLADA\n\nIPCA em 4.50% é sinal positivo. Espaço para redução de juros e oportunidades em Renda Variável.\n\nComo aproveitar? \n\nDescubra na Bussola do Investidor 🧭`,
        linkedin: `📊 INFLAÇÃO CONTROLADA - OPORTUNIDADES À VISTA\n\nCom IPCA em 4.50%, o cenário econômico apresenta sinais positivos para investidores.\n\nImplicações:\n• Preservação do poder de compra\n• Possível redução de juros no futuro\n• Oportunidades em Renda Variável\n\nEstratégias recomendadas:\n• Aumentar exposição a ações\n• Diversificar em fundos multimercado\n• Manter vigilância sobre inflação\n\nDescubra como otimizar sua carteira na Bussola do Investidor.`
      },
      defaultHashtags: {
        instagram: '#Inflação #IPCA #Investimento #Economia #FinançasPessoais #BussolaDoInvestidor #RendaVariável #Mercado #Oportunidade',
        tiktok: '#Inflação #IPCA #Investimento #Economia #FinançasPessoais #Mercado #Educação #Oportunidade',
        twitter: '#Inflação #IPCA #Investimento #Economia #Mercado #BussolaDoInvestidor',
        linkedin: '#Inflação #IPCA #Investimento #Economia #Mercado #Finanças'
      },
      cta: 'Aproveite as oportunidades na Bussola do Investidor'
    }
  };

  const currentData = socialMediaData[topic?.name] || socialMediaData['Renda Fixa em Alta'];

  const networks = [
    { id: 'instagram', name: 'Instagram', icon: Instagram, color: 'from-pink-500 to-purple-600', maxChars: 2200 },
    { id: 'tiktok', name: 'TikTok', icon: Music, color: 'from-black to-gray-800', maxChars: 2200 },
    { id: 'twitter', name: 'Twitter', icon: MessageCircle, color: 'from-blue-400 to-blue-600', maxChars: 280 },
    { id: 'linkedin', name: 'LinkedIn', icon: Linkedin, color: 'from-blue-600 to-blue-800', maxChars: 3000 }
  ];

  const toggleNetwork = (networkId) => {
    setSelectedNetworks(prev =>
      prev.includes(networkId)
        ? prev.filter(id => id !== networkId)
        : [...prev, networkId]
    );
  };

  const handleInitializeContent = (networkId) => {
    const content = currentData.defaultContent[networkId];
    const tags = currentData.defaultHashtags[networkId];
    setPostContent(content);
    setHashtags(tags);
  };

  const handleCopyToClipboard = () => {
    const fullContent = `${postContent}\n\n${hashtags}\n\n${currentData.cta}\n\nBussola do Investidor 🧭`;
    navigator.clipboard.writeText(fullContent);
    setCopiedToClipboard(true);
    setTimeout(() => setCopiedToClipboard(false), 2000);
  };

  const handleSaveDraft = () => {
    setSavedAsDraft(true);
    setTimeout(() => setSavedAsDraft(false), 2000);
  };

  const handlePublish = () => {
    // Será implementado na Fase 2 com integração real
    alert(`Post publicado em: ${selectedNetworks.join(', ')}`);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black bg-opacity-50 z-40" onClick={onClose} />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white p-6 flex items-center justify-between sticky top-0 z-10">
            <div>
              <h2 className="text-2xl font-bold">{currentData.title}</h2>
              <p className="text-blue-100 text-sm mt-1">{currentData.description}</p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-lg transition"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Imagem Preview */}
            <div>
              <p className="text-sm font-bold text-gray-600 mb-3">Imagem do Post</p>
              <img
                src={currentData.image}
                alt={currentData.title}
                className="w-full h-64 object-cover rounded-lg border border-gray-200"
              />
            </div>

            {/* Seleção de Redes */}
            <div>
              <p className="text-sm font-bold text-gray-600 mb-3">Selecione as redes para postar:</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {networks.map(network => {
                  const Icon = network.icon;
                  const isSelected = selectedNetworks.includes(network.id);
                  return (
                    <button
                      key={network.id}
                      onClick={() => toggleNetwork(network.id)}
                      className={`p-4 rounded-lg border-2 transition flex flex-col items-center gap-2 ${
                        isSelected
                          ? `bg-gradient-to-br ${network.color} text-white border-transparent`
                          : 'bg-gray-50 border-gray-200 text-gray-900 hover:border-gray-300'
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                      <p className="text-sm font-bold">{network.name}</p>
                      {isSelected && <Check className="w-4 h-4" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Conteúdo do Post */}
            <div>
              <p className="text-sm font-bold text-gray-600 mb-3">Conteúdo do Post</p>
              <div className="space-y-3">
                {selectedNetworks.length > 0 ? (
                  selectedNetworks.map(networkId => {
                    const network = networks.find(n => n.id === networkId);
                    return (
                      <div key={networkId} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <div className="flex items-center justify-between mb-3">
                          <p className="font-bold text-gray-900">{network.name}</p>
                          <button
                            onClick={() => handleInitializeContent(networkId)}
                            className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                          >
                            Carregar padrão
                          </button>
                        </div>
                        <textarea
                          value={postContent}
                          onChange={(e) => setPostContent(e.target.value)}
                          placeholder={`Digite o conteúdo para ${network.name}... (máx ${network.maxChars} caracteres)`}
                          maxLength={network.maxChars}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 resize-none"
                          rows={6}
                        />
                        <p className="text-xs text-gray-500 mt-2">
                          {postContent.length} / {network.maxChars} caracteres
                        </p>
                      </div>
                    );
                  })
                ) : (
                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-900">
                      Selecione pelo menos uma rede social para começar
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Hashtags */}
            <div>
              <p className="text-sm font-bold text-gray-600 mb-3">Hashtags</p>
              <textarea
                value={hashtags}
                onChange={(e) => setHashtags(e.target.value)}
                placeholder="Digite as hashtags separadas por espaço..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 resize-none"
                rows={3}
              />
            </div>

            {/* Call to Action */}
            <div>
              <p className="text-sm font-bold text-gray-600 mb-3">Call to Action</p>
              <input
                type="text"
                value={currentData.cta}
                readOnly
                className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-900"
              />
            </div>

            {/* Link para Bussola */}
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-900">
                <strong>Link:</strong> bussola.investidor.com.br
              </p>
            </div>

            {/* Preview */}
            <div>
              <p className="text-sm font-bold text-gray-600 mb-3">Preview do Post</p>
              <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{postContent}</p>
                <p className="text-sm text-blue-600 mt-3">{hashtags}</p>
                <p className="text-sm text-gray-600 mt-2">{currentData.cta}</p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-gray-200 p-6 bg-gray-50 flex gap-3 sticky bottom-0 z-10">
            <button
              onClick={handleCopyToClipboard}
              className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition flex items-center justify-center gap-2"
            >
              <Copy className="w-4 h-4" />
              {copiedToClipboard ? 'Copiado!' : 'Copiar para Clipboard'}
            </button>
            <button
              onClick={handleSaveDraft}
              className="flex-1 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition"
            >
              {savedAsDraft ? '✓ Salvo como Rascunho' : 'Salvar como Rascunho'}
            </button>
            <button
              onClick={handlePublish}
              disabled={selectedNetworks.length === 0}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              Publicar
            </button>
          </div>
        </div>
      </div>
    </>
  );
}