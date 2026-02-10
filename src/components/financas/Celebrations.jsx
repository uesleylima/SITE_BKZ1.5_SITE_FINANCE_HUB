
import React, { useEffect } from 'react';
import ReactConfetti from 'react-confetti';
import { useWindowSize } from 'react-use'; // Assuming react-use or create custom hook

// Custom hook if react-use not available
const useCustomWindowSize = () => {
   const [size, setSize] = React.useState({ width: window.innerWidth, height: window.innerHeight });
   React.useEffect(() => {
      const handleResize = () => setSize({ width: window.innerWidth, height: window.innerHeight });
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
   }, []);
   return size;
};

export default function Celebrations({ trigger, onComplete }) {
  const { width, height } = useCustomWindowSize();

  useEffect(() => {
    if (trigger) {
       const timer = setTimeout(() => {
          if (onComplete) onComplete();
       }, 5000);
       return () => clearTimeout(timer);
    }
  }, [trigger, onComplete]);

  if (!trigger) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[200]">
       {trigger === 'confetti' && (
          <ReactConfetti
             width={width}
             height={height}
             recycle={false}
             numberOfPieces={300}
             gravity={0.2}
          />
       )}
       {trigger === 'fireworks' && (
          // Simple CSS fireworks placeholders or logic
          <div className="absolute inset-0 flex items-center justify-center">
             <h1 className="text-6xl animate-ping">🎆</h1>
          </div>
       )}
    </div>
  );
}
