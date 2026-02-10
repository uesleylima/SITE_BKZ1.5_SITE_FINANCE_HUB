import React from 'react';

export const HOUSE_COLORS = {
  'Itaú': '#1e40af',      // Blue
  'Bradesco': '#dc2626',  // Red
  'BTG': '#7c3aed',       // Purple
  'XP': '#059669',        // Green
  'Safra': '#d97706',     // Amber (Darker for visibility)
  'Genial': '#0891b2',    // Cyan (Darker)
  'C6': '#db2777',        // Pink
  'Nubank': '#7c3aed',    // Violet
  'Caixa': '#0d9488',     // Teal
  'BKZ': '#e94560',       // BKZ Red
  'Santander': '#b91c1c', // Dark Red
  'BB': '#fcd34d'         // Yellow
};

export const ASSET_CLASS_COLORS = {
  'Ações': '#ef4444',
  'RF': '#3b82f6',
  'FII': '#10b981',
  'ETF': '#f59e0b',
  'Internacional': '#8b5cf6',
  'Cripto': '#f97316',
  'Previdência': '#06b6d4',
  'Alternativos': '#ec4899'
};

export const getHouseColor = (house) => HOUSE_COLORS[house] || '#64748b'; // Default slate
export const getAssetColor = (asset) => ASSET_CLASS_COLORS[asset] || '#64748b';

// Helper to calculate responsive dimensions
export const useChartDimensions = () => {
  const [dimensions, setDimensions] = React.useState({ width: '100%', height: 500 });

  React.useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 768) {
        setDimensions({ width: '100%', height: 350 });
      } else if (width < 1024) {
        setDimensions({ width: '100%', height: 450 });
      } else {
        setDimensions({ width: '100%', height: 600 });
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return dimensions;
};