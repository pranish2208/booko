import React from 'react';
import { motion } from 'framer-motion';

export default function GlassCard({ children, className = '', glowColor = 'blue', delay = 0, hoverGlow = true }) {
  const shadowClass = glowColor === 'blue' 
    ? 'hover:shadow-[0_0_20px_rgba(0,240,255,0.25)] hover:border-cyber-blue/40' 
    : 'hover:shadow-[0_0_20px_rgba(217,70,239,0.25)] hover:border-cyber-purple/40';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: 'easeOut' }}
      whileHover={hoverGlow ? { y: -5, transition: { duration: 0.2 } } : {}}
      className={`glass-panel rounded-2xl p-6 transition-all duration-300 ${hoverGlow ? shadowClass : ''} ${className}`}
    >
      {children}
    </motion.div>
  );
}
