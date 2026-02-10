import React, { useState } from 'react';
import { MessageCircle, Share2 } from 'lucide-react';
import SimplePostModal from '../Posts/SimplePostModal';
import FabiChatModal from '../Fabi/FabiChatModal';

export default function FabiHeaderMinimal() {
  const [showPostModal, setShowPostModal] = useState(false);
  const [showChatModal, setShowChatModal] = useState(false);

  // Using the provided specific image URL for Fabi
  const fabiImage = 'https://horizons-cdn.hostinger.com/015f20d7-b6b1-40a0-b35b-322d153709c4/d59a7a5a8a2f7390060a45e68459db29.png';

  return (
    <>
      <div className="bg-white border border-gray-200 px-6 py-4 mb-6 rounded-lg shadow-sm">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Foto + Texto */}
          <div className="flex items-center gap-4 flex-1">
            {/* Foto Fabi */}
            <div className="w-16 h-16 flex-shrink-0">
              <img
                src={fabiImage}
                alt="Fabi - Seu Copilote"
                className="w-full h-full rounded-full object-cover border-2 border-blue-600 shadow-md p-0.5 bg-white"
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/200?text=Fabi';
                }}
              />
            </div>

            {/* Texto */}
            <div className="flex-1 text-center md:text-left">
              <h3 className="text-lg font-bold text-gray-900">
                Seu copilote de Marketing e Investimento
              </h3>
              <p className="text-sm text-gray-600 mt-1 max-w-xl">
                Ajuda você a entender o mercado, compartilhar insights nas redes sociais e tomar melhores decisões.
              </p>
            </div>
          </div>

          {/* Botões */}
          <div className="flex gap-3 flex-shrink-0 w-full md:w-auto justify-center">
            <button
              onClick={() => setShowChatModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition flex items-center gap-2 whitespace-nowrap shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              Conversar com Fabi
            </button>

            <button
              onClick={() => setShowPostModal(true)}
              className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition flex items-center gap-2 whitespace-nowrap shadow-sm"
            >
              <Share2 className="w-4 h-4" />
              Postar nas Redes
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <SimplePostModal
        isOpen={showPostModal}
        onClose={() => setShowPostModal(false)}
        onSuccess={() => {
          // Atualizar lista de posts se necessário
          console.log("Post criado com sucesso");
        }}
      />

      <FabiChatModal
        isOpen={showChatModal}
        onClose={() => setShowChatModal(false)}
      />
    </>
  );
}