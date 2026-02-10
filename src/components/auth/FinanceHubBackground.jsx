
import React, { useState, useEffect } from 'react';

const FinanceHubBackground = () => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [error, setError] = useState(false);
  
  // High quality finance/tech background from Unsplash
  const imageUrl = "https://images.unsplash.com/photo-1679830238737-5bc41f101bbb?q=80&w=2532&auto=format&fit=crop";

  useEffect(() => {
    const img = new Image();
    img.src = imageUrl;
    
    img.onload = () => {
      console.log('FinanceHubBackground: Image loaded successfully');
      setImageLoaded(true);
      updateDebugInfo(true, null);
    };

    img.onerror = (e) => {
      console.error('FinanceHubBackground: Error loading image', e);
      setError(true);
      updateDebugInfo(false, 'Failed to load image');
    };

    // Initial debug info
    updateDebugInfo(false, null);

    return () => {
       if (window.__FINANCE_HUB_DEBUG__) delete window.__FINANCE_HUB_DEBUG__.video;
    }
  }, []);

  const updateDebugInfo = (ready, err) => {
    if (!window.__FINANCE_HUB_DEBUG__) window.__FINANCE_HUB_DEBUG__ = {};
    window.__FINANCE_HUB_DEBUG__.video = {
      type: 'Static Image (Globe/Planet)',
      mode: 'Static Background',
      ready: ready,
      src: imageUrl,
      playing: true, // Static image is always "active"
      error: err
    };
  };

  return (
    <div className="fixed inset-0 z-0 w-full h-full overflow-hidden bg-[#0B1929]">
      {/* Fallback Gradient if image fails or loading */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0B1929] via-[#0f2135] to-[#16283E]" />

      {/* Background Image with Fade Transition */}
      <div 
        className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
        style={{
          backgroundImage: `url(${imageUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      />

      {/* Reduced Overlay (40-50% opacity) */}
      <div 
        className="absolute inset-0 z-[1]" 
        style={{
          background: 'linear-gradient(135deg, rgba(11, 25, 41, 0.45) 0%, rgba(26, 42, 58, 0.45) 100%)'
        }}
      />
      
      {/* Vignette Effect for Edge Darkening */}
      <div className="absolute inset-0 z-[2] pointer-events-none bg-[radial-gradient(circle_at_center,transparent_50%,rgba(11,25,41,0.8)_100%)]" />
    </div>
  );
};

export default FinanceHubBackground;
