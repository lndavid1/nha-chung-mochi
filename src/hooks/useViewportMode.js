import { useState, useEffect } from 'react';

function readViewport() {
  if (typeof window === 'undefined') {
    return { width: 390, height: 844, isTablet: false, isLandscape: false, isTabletLandscape: false };
  }
  const width = window.innerWidth || 390;
  const height = window.innerHeight || 844;
  const isTablet = Math.min(width, height) >= 600 || width >= 768;
  const isLandscape = width > height;
  return {
    width,
    height,
    isTablet,
    isLandscape,
    isTabletLandscape: isTablet && isLandscape
  };
}

export function useViewportMode() {
  const [vp, setVp] = useState(readViewport);

  useEffect(() => {
    let timer = null;
    const handleResize = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        setVp(readViewport());
      }, 100);
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  return vp;
}
