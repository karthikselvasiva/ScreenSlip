import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Premium, theme-aware Splash Screen for ScreenSlip.
 * Animates the logo, progress bar, and sequentially updates system logs.
 */
export function SplashScreen({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Connecting audio pipeline...');

  useEffect(() => {
    // Dynamic progress bar tick
    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + Math.floor(Math.random() * 8) + 2;
        if (next >= 100) {
          clearInterval(interval);
          return 100;
        }
        return next;
      });
    }, 45);

    return () => clearInterval(interval);
  }, []);

  // Update status message based on progress thresholds
  useEffect(() => {
    if (progress < 25) {
      setStatusText('Connecting audio pipeline...');
    } else if (progress < 55) {
      setStatusText('Mounting storage database...');
    } else if (progress < 85) {
      setStatusText('Configuring video canvas layout...');
    } else if (progress < 100) {
      setStatusText('Initializing studio interface...');
    } else {
      setStatusText('Ready!');
      // Slight delay at 100% for satisfying visual closure
      const timeout = setTimeout(() => {
        onComplete();
      }, 400);
      return () => clearTimeout(timeout);
    }
  }, [progress, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ 
        opacity: 0, 
        scale: 1.05,
        filter: 'blur(8px)',
        transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } 
      }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 overflow-hidden select-none"
      style={{
        background: 'var(--surface)',
        transition: 'background-color 0.3s ease',
      }}
    >
      {/* Background Decorative Glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div 
          className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full blur-[120px] opacity-10"
          style={{ background: 'var(--accent-color)' }}
        />
        <div 
          className="absolute -bottom-[20%] -right-[10%] w-[50%] h-[50%] rounded-full blur-[120px] opacity-10"
          style={{ background: 'var(--accent-color)' }}
        />
      </div>

      {/* Main Logo & Content Container */}
      <div className="flex flex-col items-center max-w-sm w-full text-center relative z-10">
        
        {/* Glowing Logo Container */}
        <div className="relative mb-6">
          {/* Subtle Ambient Pulsating Glow */}
          <motion.div 
            animate={{ 
              scale: [1, 1.1, 1],
              opacity: [0.3, 0.6, 0.3] 
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
            className="absolute inset-0 w-24 h-24 rounded-[28px] blur-[20px] pointer-events-none"
            style={{ 
              background: 'linear-gradient(135deg, var(--accent-color) 0%, #E57399 100%)',
            }}
          />

          {/* Actual SVG Logo (Matches Favicon exactly) */}
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ 
              type: 'spring', 
              stiffness: 100, 
              damping: 15,
              delay: 0.1 
            }}
            className="relative w-24 h-24 rounded-[28px] overflow-hidden flex items-center justify-center shadow-lg"
            style={{ 
              background: 'linear-gradient(135deg, var(--accent-color) 0%, #B52B58 100%)',
            }}
          >
            <svg 
              className="w-14 h-14 text-white" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <path d="m16 13 5.223 3.832a.5.5 0 0 0 .777-.416V7.584a.5.5 0 0 0-.777-.416L16 11"/>
              <rect x="2" y="6" width="14" height="12" rx="2"/>
            </svg>
          </motion.div>
        </div>

        {/* Brand Name */}
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          className="text-3xl font-extrabold tracking-tight mb-2"
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          <span className="mulberry-gradient-text">ScreenSlip</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
          className="text-xs tracking-widest font-semibold uppercase mb-8"
          style={{ 
            color: 'var(--text-muted)',
            letterSpacing: '0.15em'
          }}
        >
          Premium Studio Capture
        </motion.p>

        {/* Progress Bar Container */}
        <div className="w-full bg-[var(--surface-3)] h-[5px] rounded-full overflow-hidden mb-4 relative">
          {/* Shimmer Track Background */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[rgba(255,255,255,0.15)] to-transparent animate-shimmer" style={{ backgroundSize: '200% 100%' }} />
          
          {/* Active Filling Progress */}
          <motion.div 
            className="h-full rounded-full"
            style={{ 
              width: `${progress}%`,
              background: 'linear-gradient(90deg, var(--accent-color) 0%, #E57399 100%)',
              boxShadow: '0 0 8px var(--accent-color)',
              transition: 'width 0.1s ease-out'
            }}
          />
        </div>

        {/* Sequential Logs / Status */}
        <div className="h-6 flex items-center justify-center">
          <motion.span
            key={statusText}
            initial={{ y: 6, opacity: 0 }}
            animate={{ y: 0, opacity: 0.75 }}
            exit={{ y: -6, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="text-[11px] font-medium tracking-wide uppercase"
            style={{ 
              color: 'var(--text-secondary)',
              fontFamily: 'var(--font-body)'
            }}
          >
            {statusText}
          </motion.span>
        </div>

      </div>

      {/* Premium Studio Footnote */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.25 }}
        transition={{ delay: 0.6, duration: 1 }}
        className="absolute bottom-8 text-[10px] tracking-widest font-bold uppercase"
        style={{ color: 'var(--text-muted)' }}
      >
        Designed in California
      </motion.div>
    </motion.div>
  );
}
