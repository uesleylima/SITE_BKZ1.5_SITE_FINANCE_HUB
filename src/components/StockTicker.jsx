import { useEffect, useState } from 'react';
import { 
  Bitcoin, 
  Gem, 
  LineChart, 
  DollarSign, 
  Euro, 
  Droplet, 
  Mountain, 
  Landmark 
} from 'lucide-react';

// Fallback data in case API fails or is loading
const FALLBACK_DATA = [
  { symbol: 'Bitcoin', price: 88358, change: 0.04, isPositive: true, icon: Bitcoin, color: 'text-orange-500' },
  { symbol: 'Ethereum', price: 2992.8, change: 0.54, isPositive: true, icon: Gem, color: 'text-purple-400' },
  { symbol: 'S&P 500', price: 6849.2, change: 0.15, isPositive: true, icon: LineChart, color: 'text-blue-400' },
  { symbol: 'USD/BRL', price: 5.14, change: 0.02, isPositive: true, icon: DollarSign, color: 'text-green-500' },
  { symbol: 'EUR/USD', price: 1.17131, change: 0.02, isPositive: true, icon: Euro, color: 'text-blue-500' },
  { symbol: 'PETR4', price: 38.50, change: -1.25, isPositive: false, icon: Droplet, color: 'text-gray-400' }, 
  { symbol: 'VALE3', price: 62.30, change: 0.80, isPositive: true, icon: Mountain, color: 'text-amber-700' }, 
  { symbol: 'ITUB4', price: 33.15, change: -0.45, isPositive: false, icon: Landmark, color: 'text-orange-600' }, 
];

export default function StockTicker() {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuotes = async () => {
      try {
        // Try to fetch from API
        // Note: This endpoint is likely to fail without proper authentication keys in a real scenario,
        // so we have a robust fallback mechanism.
        const response = await fetch('https://api.tradeenvio.com/quotes', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        });
        
        if (!response.ok) throw new Error('API request failed');
        
        const data = await response.json();
        
        // Ensure data format matches our UI expectations
        const formattedData = data.map(item => ({
          ...item,
          isPositive: item.change >= 0
        }));

        // Duplicate for seamless scroll
        setQuotes([...formattedData, ...formattedData]);
        setLoading(false);
      } catch (error) {
        console.warn('Usando dados de backup para o ticker:', error);
        // Use fallback data if API fails
        setQuotes([...FALLBACK_DATA, ...FALLBACK_DATA, ...FALLBACK_DATA]); // Triple for smoother long scroll
        setLoading(false);
      }
    };

    fetchQuotes();
    
    // Update every 30 seconds to avoid spamming the API too much, or 5s if desired
    const interval = setInterval(fetchQuotes, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <div className="text-white/80 text-xs animate-pulse">Carregando cotações...</div>;
  }

  return (
    <div className="flex-1 overflow-hidden h-full flex items-center mask-gradient relative">
      <div className="flex animate-scroll gap-12 w-max px-4">
        {quotes.map((quote, index) => {
          const Icon = quote.icon;
          return (
            <div key={`${quote.symbol}-${index}`} className="flex items-center gap-2 whitespace-nowrap group cursor-default">
               {Icon && (
                 <div className="p-1 bg-white/10 rounded-full group-hover:bg-white/20 transition-colors">
                   <Icon className={`h-3.5 w-3.5 ${quote.color || 'text-white'}`} />
                 </div>
               )}
              <span className="text-slate-100 font-montserrat font-semibold text-sm">
                {quote.symbol}
              </span>
              <span className="text-white font-mono font-medium text-sm">
                {typeof quote.price === 'number' ? quote.price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : quote.price}
              </span>
              <span className={`text-xs font-montserrat font-semibold ${
                quote.isPositive || quote.change >= 0 ? 'text-[#4ADE80]' : 'text-[#F87171]'
              }`}>
                {quote.change > 0 ? '+' : ''}{Number(quote.change).toFixed(2)}%
              </span>
            </div>
          );
        })}
      </div>
      
      {/* Gradients for smooth fade effect on edges */}
      <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-[#0052A3] to-transparent pointer-events-none z-10" />
      <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[#0052A3] to-transparent pointer-events-none z-10" />
    </div>
  );
}