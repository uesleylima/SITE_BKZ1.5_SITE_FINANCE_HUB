
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, X } from 'lucide-react';

export default function FullScreenHeader() {
  const navigate = useNavigate();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-center px-6 py-4 bg-gradient-to-b from-slate-900/80 to-transparent backdrop-blur-md transition-all duration-200">
      <div className="w-full max-w-6xl flex items-center justify-between">
        <button 
          onClick={() => navigate('/')}
          className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-all duration-200 text-white/70 hover:text-white"
          aria-label="Ir para Home"
        >
          <Home size={20} />
        </button>

        <button 
          onClick={() => navigate('/')}
          className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-all duration-200 text-white/70 hover:text-white"
          aria-label="Fechar"
        >
          <X size={20} />
        </button>
      </div>
    </header>
  );
}
