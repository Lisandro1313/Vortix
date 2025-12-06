import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface GlassPanelProps {
  children: ReactNode;
  className?: string;
  glow?: boolean;
}

export function GlassPanel({ children, className = '', glow = false }: GlassPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className={`
        relative overflow-hidden
        bg-gradient-to-br from-white/5 to-white/[0.02]
        backdrop-blur-2xl backdrop-saturate-150
        border border-white/10
        rounded-3xl shadow-2xl
        ${glow ? 'shadow-primary/20' : ''}
        ${className}
      `}
    >
      {glow && (
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-secondary/10 animate-pulse" />
      )}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
