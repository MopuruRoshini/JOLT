import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PRIORITY_META, STATUS_META } from '../../utils/constants';

export function PriorityBadge({ priority }) {
  const meta = PRIORITY_META[priority] || PRIORITY_META.Medium;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-semibold border rounded-full ${meta.badgeClass}`}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: meta.dotColor }}
      />
      {meta.label}
    </span>
  );
}

export function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META['To Do'];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-[11px] font-semibold border rounded-full ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
}

export function AnimatedNumber({ value = 0, suffix = '' }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const target = Number(value) || 0;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(target);
      return undefined;
    }

    let frameId;
    const duration = 550;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value]);

  return (
    <span>
      {display}
      {suffix}
    </span>
  );
}

export function LoadingSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-3" aria-label="Loading content">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-14 rounded-2xl lavender-glass-soft animate-pulse flex items-center justify-between px-5"
        >
          <div className="h-3 rounded-full bg-white/25 w-1/2" />
          <div className="h-3 rounded-full bg-[#F5A4D4]/30 w-20" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ code = 'EMPTY', title, description, actionLabel, onAction }) {
  return (
    <div className="rounded-3xl lavender-glass-soft p-8 sm:p-10 text-center">
      <span className="inline-block px-3 py-1 rounded-full bg-white/15 border border-white/25 text-[10px] font-semibold uppercase tracking-widest text-[#FFB7A3] mb-3">
        {code}
      </span>
      <h3 className="font-display text-2xl font-bold text-white mb-2">{title}</h3>
      <p className="text-sm text-[#FFE0E9]/80 max-w-md mx-auto mb-6 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={onAction}
          className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#9748F5] to-[#F5A4D4] text-white shadow-glow border border-white/30"
        >
          {actionLabel}
        </motion.button>
      )}
    </div>
  );
}

export function ConfirmDialog({
  open,
  title = 'Delete Task',
  message,
  confirmLabel = 'Delete Task',
  onConfirm,
  onCancel,
  loading = false,
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#291052]/70 backdrop-blur-md p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ scale: 0.94, y: 14 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, y: 14 }}
            className="w-full max-w-md rounded-3xl lavender-glass p-6 text-white"
          >
            <span className="inline-block px-3 py-1 rounded-full bg-[#F5A4D4]/25 border border-[#F5A4D4]/45 text-[#FFE0E9] text-[10px] font-semibold uppercase tracking-widest mb-3">
              Confirm Action
            </span>
            <h3 className="font-display text-2xl font-bold mb-2">{title}</h3>
            <p className="text-sm text-[#FFE0E9]/85 mb-6 leading-relaxed">{message}</p>
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/15">
              <button
                type="button"
                onClick={onCancel}
                disabled={loading}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/15 border border-white/25 hover:bg-white/25 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={loading}
                className="px-5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#F5A4D4] to-[#FFB7A3] text-[#291052] shadow-glass-sm disabled:opacity-50"
              >
                {loading ? 'Deleting...' : confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
