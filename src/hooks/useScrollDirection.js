import { useState, useEffect } from 'react';

export function useScrollDirection(elementRef = null) {
  const [scrollDirection, setScrollDirection] = useState("up");
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    let lastScrollY = elementRef?.current ? elementRef.current.scrollTop : window.scrollY;
    
    const updateScrollDirection = () => {
      const currentScrollY = elementRef?.current ? elementRef.current.scrollTop : window.scrollY;
      const direction = currentScrollY > lastScrollY ? "down" : "up";
      
      // Only update if direction changed and scroll difference is significant enough to avoid jitter
      if (direction !== scrollDirection && Math.abs(currentScrollY - lastScrollY) > 5) {
        setScrollDirection(direction);
      }
      
      lastScrollY = currentScrollY > 0 ? currentScrollY : 0;
      setScrollY(currentScrollY);
    };
    
    const target = elementRef?.current || window;
    target.addEventListener("scroll", updateScrollDirection, { passive: true });
    
    return () => {
      target.removeEventListener("scroll", updateScrollDirection);
    };
  }, [scrollDirection, elementRef]);

  return { scrollDirection, scrollY };
}