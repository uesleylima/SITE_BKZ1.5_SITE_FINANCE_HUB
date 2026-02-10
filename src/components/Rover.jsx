
import React, { useEffect, useState, useRef } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { cn } from '@/lib/utils';
import { useTheme } from '@/contexts/ThemeContext';

export default function Rover({ 
  className,
  positiveColor = '#16a34a', // Standard green-600
  negativeColor = '#dc2626'  // Standard red-600
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const containerRef = useRef(null);
  const { theme } = useTheme();

  // Helper to format currency for display
  const formatCurrency = (val) => {
    if (val === undefined || val === null) return 'R$ 0,00';
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  const formatPercentage = (val) => {
    if (val === undefined || val === null) return '0.00%';
    const num = Number(val);
    const sign = num > 0 ? '+' : '';
    return `${sign}${num.toFixed(2)}%`;
  };

  // Helper seguro para converter valores mistos (string formatada ou number raw) para number JS
  const safeCurrencyToNumber = (value) => {
    if (value === null || value === undefined) return 0;
    
    // Se já for número, retorna direto
    if (typeof value === 'number') return value;
    
    // Se for string, tenta limpar formatação PT-BR
    if (typeof value === 'string') {
      try {
        // Remove 'R$', espaços e pontos de milhar, troca vírgula decimal por ponto
        const cleanString = value.replace('R$', '').replace(/\s/g, '').replace(/\./g, '').replace(',', '.');
        const number = Number(cleanString);
        return isNaN(number) ? 0 : number;
      } catch (e) {
        console.warn('Erro ao converter moeda:', value, e);
        return 0;
      }
    }

    // Fallback
    return 0;
  };

  useEffect(() => {
    const fetchMarketData = async () => {
      try {
        const { data, error } = await supabase
          .from('dt_assets')
          .select(`
            symbol,
            dt_positions!inner (
               current_price,
               buy_value
            )
          `)
          .limit(10); // Limit to keep it lightweight

        if (error) throw error;
        
        // Transform data for ticker
        const tickerItems = (data || []).map(item => {
           const pos = item.dt_positions?.[0];
           
           // Correção Crítica: Uso de função segura para conversão
           const current = safeCurrencyToNumber(pos?.current_price);
           const buy = safeCurrencyToNumber(pos?.buy_value);
           
           // Mock variation logic if we don't have explicit daily change
           const variation = buy > 0 ? ((current - buy) / buy) * 100 : 0;

           return {
             symbol: item.symbol || 'UNK',
             price: current,
             variation: variation
           };
        });

        // If no data, fallback to static mock for demo
        if (tickerItems.length === 0) {
           setItems([
             { symbol: 'IBOV', price: 128500, variation: 0.45 },
             { symbol: 'DOL', price: 4.95, variation: -0.23 },
             { symbol: 'PETR4', price: 38.40, variation: 1.20 },
             { symbol: 'VALE3', price: 68.10, variation: -0.50 },
             { symbol: 'ITUB4', price: 32.50, variation: 0.80 },
             { symbol: 'BBAS3', price: 56.20, variation: 1.50 },
           ]);
        } else {
           setItems(tickerItems);
        }

      } catch (err) {
        console.error("Error fetching rover data", err);
        // Fallback
        setItems([
             { symbol: 'IBOV', price: 128500, variation: 0.45 },
             { symbol: 'DOL', price: 4.95, variation: -0.23 },
             { symbol: 'PETR4', price: 38.40, variation: 1.20 }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchMarketData();
  }, []);

  if (loading) return null;

  return (
    <div 
      className={cn("w-full overflow-hidden flex items-center h-full", className)}
      ref={containerRef}
      style={{
        maskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
        WebkitMaskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)'
      }}
    >
      <div className="flex animate-scroll-left hover:pause items-center gap-8 whitespace-nowrap px-4">
        {/* Duplicate items for infinite scroll effect */}
        {[...items, ...items, ...items].map((item, idx) => (
          <div key={`${item.symbol}-${idx}`} className="flex items-center gap-2 text-xs font-medium" style={{ fontFamily: 'Inter, sans-serif' }}>
            <span className="font-bold tracking-wide" style={{ color: 'var(--text)' }}>
                {item.symbol}
            </span>
            <span style={{ color: 'var(--text-muted)' }}>
                {formatCurrency(item.price)}
            </span>
            <span 
                className="font-semibold"
                style={{ 
                    color: item.variation >= 0 ? positiveColor : negativeColor 
                }}
            >
              {item.variation > 0 ? '▲' : '▼'} {Math.abs(item.variation).toFixed(2)}%
            </span>
          </div>
        ))}
      </div>
      
      <style>{`
        @keyframes scroll-left {
          0% { transform: translateX(0); }
          100% { transform: translateX(-33.33%); }
        }
        .animate-scroll-left {
          animation: scroll-left 30s linear infinite;
        }
        .hover\\:pause:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
}
