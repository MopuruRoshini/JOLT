import { motion } from 'framer-motion';

export function JoltLogoMark({ className = 'w-9 h-9', animated = true }) {
  return (
    <motion.svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      whileHover={animated ? { scale: 1.08, rotate: -4 } : undefined}
      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="joltLogoGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6735D8" />
          <stop offset="55%" stopColor="#9748F5" />
          <stop offset="100%" stopColor="#F5A4D4" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="18"
        fill="url(#joltLogoGrad)"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="2"
      />
      <path
        d="M36 12L17 36h13l-3 16 20-26H34l2-14z"
        fill="#FFFFFF"
      />
      <circle cx="48" cy="16" r="3.5" fill="#FFB7A3" />
    </motion.svg>
  );
}
