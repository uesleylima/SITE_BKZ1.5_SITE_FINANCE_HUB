import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import defaultBkzLogo from '../assets/logos/bkz-capital-logo.svg';
import { configuracoesService } from '@/services/configuracoesService';
import { cn } from '@/lib/utils';

export default function Logo({ className }) {
  const [logoUrl, setLogoUrl] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    
    const fetchLogo = async () => {
      try {
        const url = await configuracoesService.obterConfiguracao('logo_url');
        if (isMounted) {
           // Se a URL estiver vazia, usa null para cair no fallback
           setLogoUrl(url || null);
        }
      } catch (e) {
        console.error("Erro ao carregar logo:", e);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchLogo();

    return () => { isMounted = false; };
  }, []);

  return (
    <Link 
      to="/dashboard" 
      className={cn(
        "flex items-center gap-3 group select-none hover:opacity-80 transition-opacity",
        className
      )}
    >
      <img 
        src={logoUrl || defaultBkzLogo} 
        alt="Logo" 
        className={cn(
          "h-10 w-auto object-contain transition-all duration-300",
          loading ? "opacity-0" : "opacity-100"
        )}
      />
    </Link>
  );
}