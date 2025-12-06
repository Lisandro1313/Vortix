import { motion } from 'framer-motion';
import { Maximize2, Minimize2, Monitor } from 'lucide-react';
import { useEffect, useState } from 'react';

interface FullscreenWrapperProps {
  children: React.ReactNode;
  enabled?: boolean;
}

export function FullscreenWrapper({ children, enabled = true }: FullscreenWrapperProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = async () => {
    if (!enabled) return;

    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error('Error toggling fullscreen:', error);
    }
  };

  if (!enabled) {
    return <>{children}</>;
  }

  return (
    <div className="relative">
      {/* Botón de pantalla completa */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={toggleFullscreen}
        className="fixed bottom-6 right-6 z-50 bg-gradient-to-br from-primary to-secondary text-white p-4 rounded-full shadow-2xl hover:shadow-primary/50 transition-all"
        title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
      >
        {isFullscreen ? (
          <Minimize2 className="w-6 h-6" />
        ) : (
          <Maximize2 className="w-6 h-6" />
        )}
      </motion.button>

      {/* Indicador de modo pantalla completa */}
      {isFullscreen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-darker/90 backdrop-blur-xl border border-primary/30 rounded-full px-6 py-2 flex items-center gap-2"
        >
          <Monitor className="w-4 h-4 text-primary" />
          <span className="text-sm text-white">Modo Pantalla Completa</span>
          <kbd className="ml-2 px-2 py-1 bg-primary/20 rounded text-xs">ESC para salir</kbd>
        </motion.div>
      )}

      {children}
    </div>
  );
}
