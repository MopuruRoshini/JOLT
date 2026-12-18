import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

export default function BackgroundCanvas() {
  const { isDay } = useTheme();

  return (
    <div
      className={`fixed inset-0 pointer-events-none z-0 overflow-hidden transition-all duration-700 ${
        isDay ? 'sunset-sky-day' : 'sunset-sky-dusk'
      }`}
      aria-hidden="true"
    >
      {/* Large Glass Studio Window Frames + Volumetric Sunset Rays */}
      <div className="absolute inset-0 opacity-35">
        <div
          className="absolute -top-24 right-[6%] w-[58vw] max-w-[780px] h-[90vh] border border-white/25 rounded-t-[48px] bg-gradient-to-b from-[#FFB7A3]/20 via-[#F5A4D4]/10 to-transparent"
          style={{ transform: 'perspective(1100px) rotateY(-14deg)' }}
        >
          <div className="grid grid-cols-3 h-full divide-x divide-white/20">
            <div className="border-b border-white/15 h-2/3" />
            <div className="border-b border-white/15 h-2/3" />
            <div className="border-b border-white/15 h-2/3" />
          </div>
        </div>
      </div>

      {/* Diagonal Volumetric Sunlight Shafts */}
      <div
        className="absolute -top-40 right-[12%] w-[420px] h-[120vh] bg-gradient-to-b from-[#FFE0E9]/25 via-[#FFB7A3]/10 to-transparent blur-2xl"
        style={{ transform: 'rotate(24deg)' }}
      />
      <div
        className="absolute -top-32 right-[30%] w-[260px] h-[110vh] bg-gradient-to-b from-[#F5A4D4]/20 via-[#D9B8FF]/10 to-transparent blur-3xl"
        style={{ transform: 'rotate(22deg)' }}
      />

      {/* Floating Sunset Ambient Orbs */}
      <motion.div
        animate={{ y: [0, -20, 0], scale: [1, 1.05, 1] }}
        transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[10%] right-[12%] w-96 h-96 rounded-full bg-[#FFB7A3]/30 blur-[90px]"
      />
      <motion.div
        animate={{ y: [0, 22, 0], x: [0, -14, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-[5%] left-[6%] w-[440px] h-[440px] rounded-full bg-[#9748F5]/35 blur-[110px]"
      />
      <motion.div
        animate={{ y: [0, -14, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[45%] left-[38%] w-80 h-80 rounded-full bg-[#F5A4D4]/22 blur-[100px]"
      />

      {/* Subtle Decorative Studio Plants Silhouette (bottom-left & bottom-right depth) */}
      <svg
        viewBox="0 0 260 280"
        fill="none"
        className="hidden md:block absolute -bottom-8 -left-6 w-56 h-60 opacity-25"
      >
        <path
          d="M90 270C85 210 55 150 22 108C68 112 96 150 105 210"
          fill="#291052"
        />
        <path
          d="M110 270C118 195 148 130 198 92C162 145 142 200 132 270"
          fill="#291052"
        />
        <path
          d="M102 270C102 180 108 110 116 42C136 96 132 182 120 270"
          fill="#6735D8"
        />
      </svg>
    </div>
  );
}
