import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const ScrollProgressBar = () => {
  const [progress, setProgress] = useState(0);
  const location = useLocation();

  useEffect(() => {
    const update = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [location.pathname]);

  return <div className="no-print fixed left-0 top-0 z-[60] h-1 bg-gold transition-[width] duration-150" style={{ width: `${progress}%` }} />;
};

export default ScrollProgressBar;
