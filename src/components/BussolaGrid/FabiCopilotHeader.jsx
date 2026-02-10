import React, { useState } from 'react';
import { MessageCircle, Share2, Zap, ChevronDown, Bot, TrendingUp, TrendingDown } from 'lucide-react';
import SocialMediaPostModal from './SocialMediaPostModal';

export default function FabiCopilotHeader({ onOpenChat }) {
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const trendingTopics = [
    { id: 1, name: 'Renda Fixa em Alta', trend: 'up' },
    { id: 2, name: 'Câmbio Alto Preocupa', trend: 'up' },
    { id: 3, name: 'Inflação Controlada', trend: 'down' }
  ];

  const handleOpenPostModal = (topic) => {
    setSelectedTopic(topic);
    setIsPostModalOpen(true);
    setIsDropdownOpen(false);
  };

  return (
    <>
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg p-6 text-white mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <Bot className="w-8 h-8 text-yellow-300" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Olá! Sou a Fabi</h1>
              <p className="text-blue-100 mt-1">Seu Copilot de Marketing & Investimentos</p>
              <p className="text-xs text-blue-200 mt-2">
                Ajudo você a entender o mercado e compartilhar insights nas redes sociais
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={onOpenChat}
              className="px-6 py-3 bg-white text-blue-600 rounded-lg font-bold hover:bg-blue-50 transition flex items-center gap-2"
            >
              <MessageCircle className="w-5 h-5" />
              Conversar com Fabi
            </button>

            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="px-6 py-3 bg-white bg-opacity-20 text-white rounded-lg font-bold hover:bg-opacity-30 transition flex items-center gap-2"
              >
                <Share2 className="w-5 h-5" />
                Postar nas Redes
                <ChevronDown className="w-4 h-4" />
              </button>

              {/* Dropdown Menu */}
              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white text-gray-900 rounded-lg shadow-xl z-50">
                  <div className="p-4 border-b border-gray-200">
                    <p className="text-sm font-bold text-gray-600">Selecione um tópico para postar:</p>
                  </div>
                  <div className="p-2 space-y-2">
                    {trendingTopics.map(topic => (
                      <button
                        key={topic.id}
                        onClick={() => handleOpenPostModal(topic)}
                        className="w-full text-left px-4 py-2 hover:bg-blue-50 rounded-lg transition text-sm font-medium text-gray-900 flex items-center justify-between"
                      >
                        {topic.name}
                        <span className="text-xs text-gray-500">
                          {topic.trend === 'up' ? (
                            <TrendingUp className="w-4 h-4 text-green-600" />
                          ) : (
                            <TrendingDown className="w-4 h-4 text-red-600" />
                          )}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Social Media Post Modal */}
      <SocialMediaPostModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        topic={selectedTopic}
      />
    </>
  );
}