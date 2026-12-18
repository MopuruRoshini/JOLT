import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Bell,
  CheckCircle2,
  Calendar,
  LayoutGrid,
  ListTodo,
  Columns3,
  BarChart3,
  Sparkles,
} from 'lucide-react';

const MINI_TASKS = [
  { title: 'Finalize Q4 Sprint Board', tag: 'Product', color: 'bg-[#F5A4D4]', done: true },
  { title: 'Sunset Studio Prototype', tag: 'Design', color: 'bg-[#FFB7A3]', done: true },
  { title: 'Sync MongoDB Analytics', tag: 'Backend', color: 'bg-[#D9B8FF]', done: false },
];

/**
 * Floating 3D translucent lavender dashboard centerpiece for the JOLT Hero.
 * Reacts smoothly to pointer movement with perspective tilt and satellite glass panels.
 */
export default function FloatingDashboard3D() {
  const [tilt, setTilt] = useState({ rotateX: 4, rotateY: -9 });

  const handleMouseMove = (e) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: 4 - y * 8,
      rotateY: -9 + x * 10,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 4, rotateY: -9 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full max-w-[560px] mx-auto py-8 px-2"
      style={{ perspective: '1400px' }}
    >
      <motion.div
        animate={{
          y: [0, -10, 0],
          rotateX: tilt.rotateX,
          rotateY: tilt.rotateY,
        }}
        transition={{
          y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
          rotateX: { type: 'spring', stiffness: 160, damping: 20 },
          rotateY: { type: 'spring', stiffness: 160, damping: 20 },
        }}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative rounded-[28px] lavender-glass p-4 sm:p-5 text-white"
      >
        {/* Top Glass Reflection Highlight */}
        <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />

        <div className="grid grid-cols-12 gap-3.5">
          {/* Mini Translucent Sidebar */}
          <div className="col-span-3 rounded-2xl bg-[#291052]/35 border border-white/20 p-3 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 px-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F5A4D4]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#FFB7A3]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#D9B8FF]" />
              </div>

              <div className="space-y-1.5 pt-2">
                {[
                  { label: 'Overview', icon: LayoutGrid, active: true },
                  { label: 'My Tasks', icon: ListTodo, active: false },
                  { label: 'Kanban', icon: Columns3, active: false },
                  { label: 'Calendar', icon: Calendar, active: false },
                  { label: 'Analytics', icon: BarChart3, active: false },
                ].map(({ label, icon: Icon, active }) => (
                  <div
                    key={label}
                    className={`flex items-center gap-2 px-2 py-1.5 rounded-xl text-[10px] font-medium ${
                      active
                        ? 'bg-gradient-to-r from-[#9748F5] to-[#F5A4D4] text-white shadow-sm'
                        : 'text-[#D9B8FF]/85'
                    }`}
                  >
                    <Icon className="w-3 h-3 shrink-0" />
                    <span className="truncate hidden sm:inline">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-white/10 p-2 text-[9px] text-[#FFE0E9] hidden sm:block">
              <span className="block font-semibold">Sync Active</span>
              <span className="opacity-75">MongoDB Cloud</span>
            </div>
          </div>

          {/* Main Floating Dashboard Interior */}
          <div className="col-span-9 space-y-3.5">
            {/* Search + Notification + Avatar */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex-1 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/15 border border-white/25 text-[11px] text-[#FFE0E9]/80">
                <Search className="w-3.5 h-3.5 text-[#D9B8FF]" />
                <span className="truncate">Search tasks, tags...</span>
              </div>
              <div className="relative p-2 rounded-xl bg-white/15 border border-white/25">
                <Bell className="w-3.5 h-3.5 text-white" />
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#FFB7A3]" />
              </div>
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#F5A4D4] to-[#6735D8] border border-white/60 flex items-center justify-center text-[10px] font-bold">
                CL
              </div>
            </div>

            {/* Stats + Circular Progress Ring */}
            <div className="grid grid-cols-12 gap-3">
              <div className="col-span-7 rounded-2xl bg-white/15 border border-white/25 p-3 space-y-2">
                <span className="text-[10px] uppercase tracking-wider text-[#D9B8FF] font-semibold">
                  Today&apos;s Pulse
                </span>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-[#291052]/35 py-2">
                    <span className="block text-sm font-bold text-white">14</span>
                    <span className="text-[9px] text-[#D9B8FF]">Done</span>
                  </div>
                  <div className="rounded-xl bg-[#291052]/35 py-2">
                    <span className="block text-sm font-bold text-[#F5A4D4]">5</span>
                    <span className="text-[9px] text-[#D9B8FF]">Active</span>
                  </div>
                  <div className="rounded-xl bg-[#291052]/35 py-2">
                    <span className="block text-sm font-bold text-[#FFB7A3]">2</span>
                    <span className="text-[9px] text-[#D9B8FF]">Due</span>
                  </div>
                </div>
              </div>

              <div className="col-span-5 rounded-2xl bg-white/15 border border-white/25 p-3 flex items-center justify-center gap-2.5">
                <svg className="w-12 h-12 -rotate-90 shrink-0" viewBox="0 0 48 48">
                  <circle cx="24" cy="24" r="18" stroke="rgba(255,255,255,0.2)" strokeWidth="5" fill="none" />
                  <circle
                    cx="24"
                    cy="24"
                    r="18"
                    stroke="#F5A4D4"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray="113"
                    strokeDashoffset="25"
                    fill="none"
                  />
                </svg>
                <div>
                  <span className="block text-base font-bold leading-none">78%</span>
                  <span className="text-[9px] text-[#FFE0E9]/80">On Track</span>
                </div>
              </div>
            </div>

            {/* Mini Task List + Calendar Strip */}
            <div className="rounded-2xl bg-white/15 border border-white/25 p-3 space-y-2">
              <div className="flex items-center justify-between text-[10px] text-[#FFE0E9]">
                <span className="font-semibold">Priority Queue</span>
                <span className="px-2 py-0.5 rounded-full bg-[#9748F5]/45 border border-white/25">
                  Dec 17–23
                </span>
              </div>
              {MINI_TASKS.map((item) => (
                <div
                  key={item.title}
                  className="flex items-center justify-between gap-2 rounded-xl bg-[#291052]/30 px-2.5 py-1.5"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${
                        item.done ? 'text-[#F5A4D4]' : 'text-white/40'
                      }`}
                    />
                    <span className="text-[11px] truncate">{item.title}</span>
                  </div>
                  <span
                    className={`shrink-0 px-2 py-0.5 rounded-full text-[9px] font-semibold text-[#291052] ${item.color}`}
                  >
                    {item.tag}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Floating Glass Satellite Card 1 (Higher Z-depth) */}
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transform: 'translateZ(42px)' }}
          className="hidden sm:flex items-center gap-2.5 absolute -top-5 -right-4 rounded-2xl lavender-glass px-3.5 py-2.5 shadow-glass"
        >
          <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-[#F5A4D4] to-[#FFB7A3] flex items-center justify-center text-[#291052]">
            <Sparkles className="w-4 h-4" />
          </span>
          <div>
            <span className="block text-[10px] text-[#FFE0E9]">Weekly Velocity</span>
            <span className="text-xs font-bold text-white">+24% Momentum</span>
          </div>
        </motion.div>

        {/* Floating Glass Satellite Card 2 */}
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transform: 'translateZ(36px)' }}
          className="hidden sm:flex items-center gap-2.5 absolute -bottom-5 right-6 rounded-2xl lavender-glass px-3.5 py-2 shadow-glass"
        >
          <Calendar className="w-4 h-4 text-[#FFB7A3]" />
          <span className="text-[11px] font-semibold text-white">
            3 Deadlines Synced Today
          </span>
        </motion.div>
      </motion.div>
    </div>
  );
}
