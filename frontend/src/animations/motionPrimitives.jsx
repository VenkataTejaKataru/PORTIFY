import { useRef, useState } from 'react';
import { motion, useScroll, useSpring, useMotionValue, useTransform } from 'framer-motion';

export const SPRING_SMOOTH = { type: 'spring', stiffness: 260, damping: 28, mass: 0.9 };
export const SPRING_SNAPPY = { type: 'spring', stiffness: 420, damping: 30 };
export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];

export function AuroraBackground({ className = '', intensity = 'normal' }) {
  const opacity = intensity === 'subtle' ? 'opacity-40' : intensity === 'strong' ? 'opacity-80' : 'opacity-60';
  return (
    <div className={`pointer-events-none fixed inset-0 overflow-hidden -z-10 ${className}`} aria-hidden="true">
      <div className="absolute inset-0 bg-[#080B14]" />
      <div className={`absolute inset-0 ${opacity}`}>
        <motion.div
          animate={{ x: ['-4%', '5%', '-2%'], y: ['-3%', '4%', '-1%'], scale: [1, 1.08, 1] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-48 left-[10%] h-[520px] w-[520px] rounded-full bg-violet-600/25 blur-[130px]"
        />
        <motion.div
          animate={{ x: ['4%', '-5%', '3%'], y: ['2%', '-4%', '2%'], scale: [1.05, 0.96, 1.05] }}
          transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[18%] -right-32 h-[480px] w-[480px] rounded-full bg-cyan-500/20 blur-[140px]"
        />
        <motion.div
          animate={{ x: ['-2%', '4%', '-3%'], y: ['4%', '-2%', '3%'] }}
          transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-[-160px] left-[30%] h-[460px] w-[600px] rounded-full bg-blue-600/15 blur-[150px]"
        />
      </div>
      <div className="absolute inset-0 subtle-grid opacity-50" />
    </div>
  );
}

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });
  return (
    <motion.div
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed top-0 left-0 right-0 z-[70] h-[2px] bg-gradient-to-r from-[#8B5CF6] via-[#3B82F6] to-[#06B6D4]"
    />
  );
}

export function PageTransition({ children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ScrollReveal({ children, delay = 0, y = 24, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.65, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGroup({ children, className = '', delay = 0 }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.08, delayChildren: delay } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = '' }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_OUT_EXPO } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MagneticButton({ children, className = '', onClick, type = 'button', disabled = false, strength = 0.18, ...props }) {
  const ref = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleMove = (e) => {
    if (!ref.current || disabled) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * strength;
    const y = (e.clientY - rect.top - rect.height / 2) * strength;
    setPos({ x, y });
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={() => setPos({ x: 0, y: 0 })}
      animate={{ x: pos.x, y: pos.y }}
      whileTap={{ scale: 0.97 }}
      transition={SPRING_SNAPPY}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
}

export function TiltGlassCard({ children, className = '', maxTilt = 6 }) {
  const ref = useRef(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(my, [0, 1], [maxTilt, -maxTilt]), { stiffness: 260, damping: 24 });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-maxTilt, maxTilt]), { stiffness: 260, damping: 24 });

  const handleMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width);
    my.set((e.clientY - rect.top) / rect.height);
  };

  const handleLeave = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  return (
    <div style={{ perspective: 1000 }} className="h-full">
      <motion.div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className={`glass-card h-full ${className}`}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function FloatingWidget({ children, className = '', duration = 6, delay = 0, distance = 10 }) {
  return (
    <motion.div
      animate={{ y: [0, -distance, 0] }}
      transition={{ duration, delay, repeat: Infinity, ease: 'easeInOut' }}
      className={`hidden md:block ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function LoadingScreen({ message = 'Loading PORTIFY...' }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#080B14] relative overflow-hidden">
      <AuroraBackground intensity="subtle" />
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-5"
      >
        <div className="relative h-14 w-14">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0 rounded-2xl border-2 border-transparent border-t-violet-400 border-r-cyan-400"
          />
          <div className="absolute inset-2 rounded-xl bg-gradient-to-br from-violet-500/20 to-cyan-500/20 backdrop-blur-xl flex items-center justify-center font-display font-bold text-lg text-gradient">
            P
          </div>
        </div>
        <p className="text-sm text-slate-400 tracking-wide">{message}</p>
      </motion.div>
    </div>
  );
}
