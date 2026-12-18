import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Folder, Pencil, Trash2, X } from 'lucide-react';
import { PriorityBadge, StatusBadge } from '../ui/EditorialPrimitives';
import { formatDateShort, isOverdue } from '../../utils/dates';
import { getCategoryStyle } from '../../utils/constants';

export default function TaskDetailModal({ task, onClose, onEdit, onDelete, onStatusChange }) {
  return (
    <AnimatePresence>
      {task && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#291052]/70 backdrop-blur-md p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ scale: 0.94, y: 16 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, y: 16 }}
            className="w-full max-w-xl rounded-[28px] lavender-glass text-white overflow-hidden"
          >
            <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-white/20 bg-white/10">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <PriorityBadge priority={task.priority} />
                  <StatusBadge status={task.status} />
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-[#D9B8FF]">
                    {task.kanbanColumn}
                  </span>
                  {isOverdue(task) && (
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FFB7A3] text-[#291052]">
                      Overdue
                    </span>
                  )}
                </div>
                <h2 className="font-display text-2xl font-bold text-white leading-tight">
                  {task.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-white/15 border border-white/25 hover:bg-white/25"
                aria-label="Close detail view"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#D9B8FF] mb-2">
                  Description
                </p>
                <p className="text-sm leading-relaxed text-[#FFE0E9]/90 whitespace-pre-wrap">
                  {task.description || 'No description added for this task yet.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 border-y border-white/15 py-4 text-xs">
                <div className="flex items-center gap-2">
                  <Folder className="w-4 h-4 text-[#D9B8FF]" />
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-semibold border ${getCategoryStyle(
                      task.category
                    )}`}
                  >
                    {task.category || 'General'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#FFB7A3]" />
                  <span className={isOverdue(task) ? 'text-[#FFB7A3] font-semibold' : 'text-[#FFE0E9]'}>
                    {formatDateShort(task.dueDate)}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#D9B8FF] mb-2.5">
                  Quick Status Update
                </p>
                <div className="flex flex-wrap gap-2">
                  {['To Do', 'In Progress', 'Completed'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onStatusChange(task._id, { status: st })}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                        task.status === st
                          ? 'bg-gradient-to-r from-[#9748F5] to-[#F5A4D4] text-white border-white/40 shadow-glow'
                          : 'bg-white/10 border-white/20 text-[#FFE0E9] hover:bg-white/20'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-[#D9B8FF]/75">
                  Created {formatDateShort(task.createdAt)}
                </span>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onEdit(task)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-white/15 border border-white/25 hover:bg-white/25"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(task)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#F5A4D4]/25 border border-[#F5A4D4]/50 text-[#FFE0E9] hover:bg-[#F5A4D4] hover:text-[#291052] transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
