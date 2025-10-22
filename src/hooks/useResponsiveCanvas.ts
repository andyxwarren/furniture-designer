import { useState, useEffect, useRef } from 'react';

interface CanvasDimensions {
  width: number;
  height: number;
}

export function useResponsiveCanvas(): CanvasDimensions {
  const [dimensions, setDimensions] = useState<CanvasDimensions>({
    width: 1200,
    height: 800,
  });
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const container = containerRef.current;
        const width = container.clientWidth;
        const height = container.clientHeight;

        // Set canvas size based on container, with some padding
        setDimensions({
          width: Math.max(320, width - 32),
          height: Math.max(400, height - 32),
        });
      }
    };

    // Find the canvas container
    const findContainer = () => {
      const container = document.querySelector('.canvas-container');
      if (container) {
        containerRef.current = container as HTMLDivElement;
        updateDimensions();
      }
    };

    // Initial setup
    findContainer();

    // Update on resize
    window.addEventListener('resize', updateDimensions);

    // Fallback: try again after a short delay if container not found immediately
    const timer = setTimeout(findContainer, 100);

    return () => {
      window.removeEventListener('resize', updateDimensions);
      clearTimeout(timer);
    };
  }, []);

  return dimensions;
}
