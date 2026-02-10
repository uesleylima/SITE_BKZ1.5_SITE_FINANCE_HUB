import React from 'react';
import { X, Check } from 'lucide-react';

export default function BussolaSidebar({ product, isOpen, onClose }) {
  if (!product) return null;

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-[60] backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-[70] transform transition-transform duration-300 ease-in-out overflow-y-auto ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-cyan-600 text-white p-6 flex items-start justify-between z-10 shadow-md">
          <div>
            <h2 className="text-2xl font-bold">{product.name}</h2>
            <p className="text-blue-100 mt-1 font-medium">{product.subtitle}</p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Força */}
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Força Atual</p>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden shadow-inner">
                <div
                  className={`h-full transition-all duration-500 ${
                    product.strength >= 75 ? 'bg-green-500' :
                    product.strength >= 50 ? 'bg-yellow-500' :
                    product.strength >= 25 ? 'bg-orange-500' :
                    'bg-red-500'
                  }`}
                  style={{ width: `${product.strength}%` }}
                />
              </div>
              <span className="text-xl font-black text-gray-900">{product.strength}/100</span>
            </div>
          </div>

          {/* Por que está em alta */}
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Por que está em alta</p>
            <p className="text-sm text-gray-800 leading-relaxed bg-blue-50/80 p-4 rounded-lg border border-blue-100 font-medium">
              {product.whyHot}
            </p>
          </div>

          {/* Checklist */}
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">O que você pode fazer</p>
            <div className="space-y-2">
              {product.checklist.map((item, index) => (
                <div key={index} className="flex gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100 hover:border-gray-200 transition-colors">
                  <div className="bg-white rounded-full p-0.5 shadow-sm h-fit">
                    <Check className="w-4 h-4 text-green-600" />
                  </div>
                  <p className="text-sm text-gray-700">{item}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Sugestões por Perfil */}
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Sugestões por Perfil</p>
            
            <div className="space-y-3">
              {/* Conservador */}
              <div className="p-3 bg-blue-50 border-l-4 border-blue-500 rounded-r-lg">
                <p className="text-xs font-bold text-blue-900 mb-1 flex items-center gap-1">🛡️ Conservador</p>
                <p className="text-sm text-blue-800">{product.suggestions.conservador}</p>
              </div>

              {/* Moderado */}
              <div className="p-3 bg-yellow-50 border-l-4 border-yellow-500 rounded-r-lg">
                <p className="text-xs font-bold text-yellow-900 mb-1 flex items-center gap-1">⚖️ Moderado</p>
                <p className="text-sm text-yellow-800">{product.suggestions.moderado}</p>
              </div>

              {/* Arrojado */}
              <div className="p-3 bg-orange-50 border-l-4 border-orange-500 rounded-r-lg">
                <p className="text-xs font-bold text-orange-900 mb-1 flex items-center gap-1">🚀 Arrojado</p>
                <p className="text-sm text-orange-800">{product.suggestions.arrojado}</p>
              </div>
            </div>
          </div>

          {/* Fonte e Atualização */}
          <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg flex justify-between items-center text-xs">
            <span className="text-gray-600">
              <strong>Fonte:</strong> {product.source}
            </span>
            <span className="text-gray-500">
              Atualizado em: {product.updatedAt}
            </span>
          </div>

          {/* Aviso */}
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-xs text-yellow-800 leading-snug">
              <strong>⚠️ Aviso:</strong> Este conteúdo é informativo. Não é recomendação personalizada. Consulte um especialista antes de investir.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}