import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Briefcase, Home, Globe, Zap, PiggyBank, Lightbulb, AlertCircle } from 'lucide-react';

export default function InteractiveCompass({ products, selectedTimeframe = 'curto' }) {
  const [rotation, setRotation] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [timeframe, setTimeframe] = useState(selectedTimeframe);

  // 8 produtos ao redor da bussola
  const compassProducts = [
    { id: 1, name: 'Renda Fixa', icon: PiggyBank, position: 'top', angle: 0, strength: 85, color: 'from-blue-500 to-blue-600' },
    { id: 2, name: 'Fundo Imobiliário', icon: Home, position: 'top-right', angle: 45, strength: 72, color: 'from-orange-500 to-orange-600' },
    { id: 3, name: 'Renda Variável', icon: TrendingUp, position: 'right', angle: 90, strength: 65, color: 'from-green-500 to-green-600' },
    { id: 4, name: 'Empreender', icon: Lightbulb, position: 'bottom-right', angle: 135, strength: 58, color: 'from-yellow-500 to-yellow-600' },
    { id: 5, name: 'Exterior', icon: Globe, position: 'bottom', angle: 180, strength: 62, color: 'from-purple-500 to-purple-600' },
    { id: 6, name: 'Alternativos', icon: Zap, position: 'bottom-left', angle: 225, strength: 55, color: 'from-pink-500 to-pink-600' },
    { id: 7, name: 'Investimentos', icon: Briefcase, position: 'left', angle: 270, strength: 70, color: 'from-indigo-500 to-indigo-600' },
    { id: 8, name: 'Reserva', icon: PiggyBank, position: 'top-left', angle: 315, strength: 90, color: 'from-cyan-500 to-cyan-600' }
  ];

  // Encontra o produto mais forte para apontar a agulha
  const strongestProduct = compassProducts.reduce((prev, current) => 
    current.strength > prev.strength ? current : prev
  );

  // Atualiza rotação da agulha
  useEffect(() => {
    // Add multiple full rotations to animate spinning
    const currentRotation = rotation % 360;
    const targetRotation = strongestProduct.angle;
    let diff = targetRotation - currentRotation;
    
    // Normalize shortest path
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    
    setRotation(prev => prev + diff);
  }, [strongestProduct.angle]);

  const getProductPosition = (angle) => {
    const radius = 140;
    const radians = (angle * Math.PI) / 180;
    const x = Math.cos(radians - Math.PI / 2) * radius;
    const y = Math.sin(radians - Math.PI / 2) * radius;
    return { x, y };
  };

  return (
    <div className="space-y-6">
      {/* Bussola Interativa */}
      <div className="bg-white rounded-lg border border-gray-200 p-8 shadow-sm">
        <div className="flex flex-col md:flex-row items-center justify-between mb-6 gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Bússola por Produto</h2>
            <p className="text-sm text-gray-600 mt-1">Agulha aponta para o produto mais forte no momento</p>
          </div>
          
          {/* Produto mais forte */}
          <div className="text-center md:text-right bg-blue-50 px-4 py-2 rounded-lg border border-blue-100">
            <p className="text-xs text-gray-600 uppercase font-semibold tracking-wider">Produto em destaque</p>
            <div className="flex items-center justify-center md:justify-end gap-2 mt-1">
              <p className="text-lg font-bold text-gray-900">{strongestProduct.name}</p>
              <span className="text-sm font-bold bg-blue-600 text-white px-2 py-0.5 rounded-full">{strongestProduct.strength}/100</span>
            </div>
          </div>
        </div>

        {/* Bussola SVG */}
        <div className="flex justify-center mb-8 py-4 overflow-hidden">
          <div className="relative w-[320px] h-[320px] md:w-[400px] md:h-[400px]">
            {/* Bussola Background */}
            <svg
              className="w-full h-full"
              viewBox="0 0 400 400"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Outer Ring Gradient Definition */}
              <defs>
                <linearGradient id="compassGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f3f4f6" />
                  <stop offset="100%" stopColor="#e5e7eb" />
                </linearGradient>
                <filter id="shadow">
                  <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#000" floodOpacity="0.1" />
                </filter>
              </defs>

              {/* Círculo externo */}
              <circle cx="200" cy="200" r="190" fill="url(#compassGradient)" stroke="#e5e7eb" strokeWidth="1" />
              
              {/* Círculo interno */}
              <circle cx="200" cy="200" r="150" fill="white" stroke="#d1d5db" strokeWidth="1" filter="url(#shadow)" />
              
              {/* Pontos Cardeais */}
              <text x="200" y="35" textAnchor="middle" fill="#9ca3af" fontSize="14" fontWeight="bold">N</text>
              <text x="200" y="375" textAnchor="middle" fill="#9ca3af" fontSize="14" fontWeight="bold">S</text>
              <text x="35" y="205" textAnchor="middle" fill="#9ca3af" fontSize="14" fontWeight="bold">O</text>
              <text x="365" y="205" textAnchor="middle" fill="#9ca3af" fontSize="14" fontWeight="bold">L</text>

              {/* Linhas de direção (N, S, L, O) */}
              <line x1="200" y1="50" x2="200" y2="70" stroke="#9ca3af" strokeWidth="2" />
              <line x1="200" y1="330" x2="200" y2="350" stroke="#9ca3af" strokeWidth="2" />
              <line x1="50" y1="200" x2="70" y2="200" stroke="#9ca3af" strokeWidth="2" />
              <line x1="330" y1="200" x2="350" y2="200" stroke="#9ca3af" strokeWidth="2" />
              
              {/* Linhas diagonais */}
              <line x1="95" y1="95" x2="110" y2="110" stroke="#e5e7eb" strokeWidth="2" />
              <line x1="305" y1="95" x2="290" y2="110" stroke="#e5e7eb" strokeWidth="2" />
              <line x1="95" y1="305" x2="110" y2="290" stroke="#e5e7eb" strokeWidth="2" />
              <line x1="305" y1="305" x2="290" y2="290" stroke="#e5e7eb" strokeWidth="2" />
              
              {/* Agulha dinâmica */}
              <g
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transformOrigin: '200px 200px',
                  transition: 'transform 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)'
                }}
              >
                {/* Cauda da agulha (sul) */}
                <path
                  d="M200 200 L190 260 L200 280 L210 260 Z"
                  fill="#ef4444"
                  opacity="0.8"
                />
                
                {/* Ponta da agulha (norte) */}
                <path
                  d="M200 200 L190 140 L200 100 L210 140 Z"
                  fill="#2563eb"
                  filter="url(#shadow)"
                />
                
                {/* Centro da agulha detalhe */}
                <circle cx="200" cy="200" r="6" fill="#1e40af" />
                <circle cx="200" cy="200" r="3" fill="#60a5fa" />
              </g>
            </svg>

            {/* Produtos ao redor */}
            <div className="absolute inset-0 pointer-events-none">
              {compassProducts.map((product) => {
                const pos = getProductPosition(product.angle);
                const Icon = product.icon;
                const isStrongest = product.id === strongestProduct.id;

                return (
                  <button
                    key={product.id}
                    onClick={() => setSelectedProduct(product.id)}
                    className={`absolute w-16 h-16 md:w-20 md:h-20 rounded-full flex flex-col items-center justify-center transition-all duration-300 pointer-events-auto shadow-sm ${
                      isStrongest
                        ? `bg-gradient-to-br ${product.color} text-white shadow-lg scale-110 ring-4 ring-white`
                        : 'bg-white border border-gray-200 text-gray-700 hover:border-blue-400 hover:text-blue-600 hover:shadow-md'
                    }`}
                    style={{
                      left: `calc(50% + ${pos.x}px - ${window.innerWidth < 768 ? 32 : 40}px)`,
                      top: `calc(50% + ${pos.y}px - ${window.innerWidth < 768 ? 32 : 40}px)`
                    }}
                  >
                    <Icon className="w-5 h-5 md:w-6 md:h-6 mb-1" />
                    <span className="text-[10px] md:text-xs font-bold text-center leading-tight px-1">
                      {product.name.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Botões de Prazo */}
        <div className="flex justify-center gap-2 md:gap-3 mb-8">
          <button 
            onClick={() => setTimeframe('curto')}
            className={`px-4 md:px-6 py-2 rounded-full font-semibold text-sm transition-all shadow-sm ${
              timeframe === 'curto' 
                ? 'bg-blue-600 text-white ring-2 ring-blue-200 ring-offset-1' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Curto Prazo
          </button>
          <button 
            onClick={() => setTimeframe('medio')}
            className={`px-4 md:px-6 py-2 rounded-full font-semibold text-sm transition-all shadow-sm ${
              timeframe === 'medio' 
                ? 'bg-blue-600 text-white ring-2 ring-blue-200 ring-offset-1' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Médio Prazo
          </button>
          <button 
            onClick={() => setTimeframe('longo')}
            className={`px-4 md:px-6 py-2 rounded-full font-semibold text-sm transition-all shadow-sm ${
              timeframe === 'longo' 
                ? 'bg-blue-600 text-white ring-2 ring-blue-200 ring-offset-1' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Longo Prazo
          </button>
        </div>

        {/* Legenda de Força */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {compassProducts.map((product) => (
            <div
              key={product.id}
              className={`p-3 rounded-lg border transition-colors ${
                product.id === strongestProduct.id 
                  ? 'bg-blue-50 border-blue-200' 
                  : 'bg-white border-gray-100 hover:border-gray-200'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <p className={`text-xs font-bold ${product.id === strongestProduct.id ? 'text-blue-900' : 'text-gray-700'}`}>
                  {product.name}
                </p>
                <span className={`text-xs font-bold ${product.id === strongestProduct.id ? 'text-blue-600' : 'text-gray-500'}`}>
                  {product.strength}%
                </span>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r ${product.color}`}
                  style={{ width: `${product.strength}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Indicadores que influenciam a Bussola */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <TrendingUp className="w-5 h-5 text-blue-600" />
          <h2 className="text-xl font-bold text-gray-900">O que influencia a Bússola</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* SELIC */}
          <div className="p-4 bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-sm transition-all group">
            <div className="flex items-center justify-between mb-2">
              <p className="font-bold text-gray-900 text-sm flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-500"></span> SELIC
              </p>
              <span className="text-sm font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">15.00%</span>
            </div>
            <p className="text-xs text-gray-500 mb-2">Taxa Básica de Juros</p>
            <div className="flex items-center gap-1.5 p-1.5 bg-green-50 rounded w-fit">
              <TrendingUp className="w-3.5 h-3.5 text-green-600" />
              <span className="text-xs text-green-700 font-semibold">Tendência de Alta</span>
            </div>
            <p className="text-xs text-gray-500 mt-2 border-t border-gray-100 pt-2 group-hover:text-gray-700">
              Impacto: <strong className="text-blue-700">Renda Fixa</strong>, Fundos
            </p>
          </div>

          {/* IPCA */}
          <div className="p-4 bg-white rounded-lg border border-gray-200 hover:border-orange-300 hover:shadow-sm transition-all group">
            <div className="flex items-center justify-between mb-2">
              <p className="font-bold text-gray-900 text-sm flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-orange-500"></span> IPCA
              </p>
              <span className="text-sm font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded">4.50%</span>
            </div>
            <p className="text-xs text-gray-500 mb-2">Inflação Oficial</p>
            <div className="flex items-center gap-1.5 p-1.5 bg-green-50 rounded w-fit">
              <TrendingDown className="w-3.5 h-3.5 text-green-600" />
              <span className="text-xs text-green-700 font-semibold">Controlada (Queda)</span>
            </div>
            <p className="text-xs text-gray-500 mt-2 border-t border-gray-100 pt-2 group-hover:text-gray-700">
              Impacto: <strong className="text-orange-700">Ativos Reais</strong>, Consumo
            </p>
          </div>

          {/* Dólar */}
          <div className="p-4 bg-white rounded-lg border border-gray-200 hover:border-purple-300 hover:shadow-sm transition-all group">
            <div className="flex items-center justify-between mb-2">
              <p className="font-bold text-gray-900 text-sm flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-purple-500"></span> Dólar
              </p>
              <span className="text-sm font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded">R$ 5.72</span>
            </div>
            <p className="text-xs text-gray-500 mb-2">Câmbio Comercial</p>
            <div className="flex items-center gap-1.5 p-1.5 bg-red-50 rounded w-fit">
              <TrendingUp className="w-3.5 h-3.5 text-red-600" />
              <span className="text-xs text-red-700 font-semibold">Pressão de Alta</span>
            </div>
            <p className="text-xs text-gray-500 mt-2 border-t border-gray-100 pt-2 group-hover:text-gray-700">
              Impacto: <strong className="text-purple-700">Exterior</strong>, Exportadoras
            </p>
          </div>

          {/* PIB */}
          <div className="p-4 bg-white rounded-lg border border-gray-200 hover:border-green-300 hover:shadow-sm transition-all group">
            <div className="flex items-center justify-between mb-2">
              <p className="font-bold text-gray-900 text-sm flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500"></span> PIB
              </p>
              <span className="text-sm font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded">2.9%</span>
            </div>
            <p className="text-xs text-gray-500 mb-2">Crescimento Econômico</p>
            <div className="flex items-center gap-1.5 p-1.5 bg-green-50 rounded w-fit">
              <TrendingUp className="w-3.5 h-3.5 text-green-600" />
              <span className="text-xs text-green-700 font-semibold">Positivo</span>
            </div>
            <p className="text-xs text-gray-500 mt-2 border-t border-gray-100 pt-2 group-hover:text-gray-700">
              Impacto: <strong className="text-green-700">Renda Variável</strong>, Emprego
            </p>
          </div>

          {/* Risco País */}
          <div className="p-4 bg-white rounded-lg border border-gray-200 hover:border-red-300 hover:shadow-sm transition-all group">
            <div className="flex items-center justify-between mb-2">
              <p className="font-bold text-gray-900 text-sm flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500"></span> Risco País
              </p>
              <span className="text-sm font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">185 bps</span>
            </div>
            <p className="text-xs text-gray-500 mb-2">CDS Brasil 5 Anos</p>
            <div className="flex items-center gap-1.5 p-1.5 bg-green-50 rounded w-fit">
              <TrendingDown className="w-3.5 h-3.5 text-green-600" />
              <span className="text-xs text-green-700 font-semibold">Melhora (Queda)</span>
            </div>
            <p className="text-xs text-gray-500 mt-2 border-t border-gray-100 pt-2 group-hover:text-gray-700">
              Impacto: <strong className="text-red-700">Fluxo Estrangeiro</strong>
            </p>
          </div>

          {/* IBOV */}
          <div className="p-4 bg-white rounded-lg border border-gray-200 hover:border-indigo-300 hover:shadow-sm transition-all group">
            <div className="flex items-center justify-between mb-2">
              <p className="font-bold text-gray-900 text-sm flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-500"></span> IBOV
              </p>
              <span className="text-sm font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">135.2k</span>
            </div>
            <p className="text-xs text-gray-500 mb-2">Índice Bovespa</p>
            <div className="flex items-center gap-1.5 p-1.5 bg-green-50 rounded w-fit">
              <TrendingUp className="w-3.5 h-3.5 text-green-600" />
              <span className="text-xs text-green-700 font-semibold">+2.5% (Mês)</span>
            </div>
            <p className="text-xs text-gray-500 mt-2 border-t border-gray-100 pt-2 group-hover:text-gray-700">
              Impacto: <strong className="text-indigo-700">Ações</strong>, Confiança
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}