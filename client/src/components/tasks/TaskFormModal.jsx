import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';
import { DEFAULT_CATEGORIES, PRIORITIES, STATUSES } from '../../utils/constants';
import { formatInputDate } from '../../utils/dates';

export default function TaskFormModal({
  open,
  initialTask = null,
  defaultColumn = undefined,
  onClose,
  onSubmitTask,
  submitting = false,
}) {
  const isEditing = Boolean(initialTask?._id);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: '',
      description: '',
      priority: 'Medium',
      status: 'To Do',
      category: 'General',
      dueDate: '',
    },
  });

  useEffect(() => {
    if (open) {
      if (initialTask) {
        reset({
          title: initialTask.title || '',
          description: initialTask.description || '',
          priority: initialTask.priority || 'Medium',
          status: initialTask.status || 'To Do',
          category: initialTask.category || 'General',
          dueDate: formatInputDate(initialTask.dueDate),
        });
      } else {
        const mappedStatus =
          defaultColumn === 'Completed'
            ? 'Completed'
            : defaultColumn === 'In Progress' || defaultColumn === 'Review'
            ? 'In Progress'
            : 'To Do';

        reset({
          title: '',
          description: '',
          priority: 'Medium',
          status: mappedStatus,
          category: 'General',
          dueDate: '',
        });
      }
    }
  }, [open, initialTask, defaultColumn, reset]);

  const submitHandler = (values) => {
    const payload = {
      title: values.title.trim(),
      description: values.description.trim(),
      priority: values.priority,
      status: values.status,
      category: values.category.trim() || 'General',
      dueDate: values.dueDate ? new Date(`${values.dueDate}T17:00:00`).toISOString() : null,
    };
    if (!isEditing && defaultColumn) {
      payload.kanbanColumn = defaultColumn;
    }
    onSubmitTask(payload);
  };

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
            initial={{ scale: 0.94, y: 18 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, y: 18 }}
            className="w-full max-w-xl rounded-[28px] lavender-glass text-white max-h-[94vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/20 bg-white/10">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#F5A4D4]">
                  <Sparkles className="w-3.5 h-3.5" />
                  {isEditing ? 'Edit Task' : 'New Task'}
                </span>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                  {isEditing ? 'Update Task Details' : 'Create a New Task'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-white/15 border border-white/25 hover:bg-white/25 transition-colors"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit(submitHandler)} className="p-5 sm:p-6 space-y-4">
              <div>
                <label htmlFor="task-title" className="block text-xs font-semibold text-[#FFE0E9] mb-1">
                  Task Title *
                </label>
                <input
                  id="task-title"
                  type="text"
                  placeholder="e.g., Ship Q4 roadmap review"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#291052]/45 border border-white/25 text-sm text-white placeholder:text-[#D9B8FF]/55 focus:outline-none focus:border-[#F5A4D4]"
                  {...register('title', {
                    required: 'Task title is required',
                    maxLength: { value: 160, message: 'Title cannot exceed 160 characters' },
                  })}
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-[#FFB7A3]">{errors.title.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="task-description" className="block text-xs font-semibold text-[#FFE0E9] mb-1">
                  Description
                </label>
                <textarea
                  id="task-description"
                  rows={2}
                  placeholder="Add notes, context, or key deliverables..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#291052]/45 border border-white/25 text-sm text-white placeholder:text-[#D9B8FF]/55 focus:outline-none focus:border-[#F5A4D4]"
                  {...register('description', {
                    maxLength: { value: 2000, message: 'Description cannot exceed 2000 characters' },
                  })}
                />
                {errors.description && (
                  <p className="mt-1 text-xs text-[#FFB7A3]">{errors.description.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="task-priority" className="block text-xs font-semibold text-[#FFE0E9] mb-1">
                    Priority
                  </label>
                  <select
                    id="task-priority"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#291052]/65 border border-white/25 text-sm text-white focus:outline-none focus:border-[#F5A4D4]"
                    {...register('priority')}
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p} className="bg-[#291052] text-white">
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="task-status" className="block text-xs font-semibold text-[#FFE0E9] mb-1">
                    Status
                  </label>
                  <select
                    id="task-status"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#291052]/65 border border-white/25 text-sm text-white focus:outline-none focus:border-[#F5A4D4]"
                    {...register('status')}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s} className="bg-[#291052] text-white">
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="task-category" className="block text-xs font-semibold text-[#FFE0E9] mb-1">
                    Category
                  </label>
                  <input
                    id="task-category"
                    type="text"
                    list="jolt-category-options"
                    placeholder="Engineering, Design..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#291052]/45 border border-white/25 text-sm text-white placeholder:text-[#D9B8FF]/55 focus:outline-none focus:border-[#F5A4D4]"
                    {...register('category', {
                      maxLength: { value: 60, message: 'Category cannot exceed 60 characters' },
                    })}
                  />
                  <datalist id="jolt-category-options">
                    {DEFAULT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label htmlFor="task-due-date" className="block text-xs font-semibold text-[#FFE0E9] mb-1">
                    Due Date
                  </label>
                  <input
                    id="task-due-date"
                    type="date"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#291052]/45 border border-white/25 text-sm text-white focus:outline-none focus:border-[#F5A4D4]"
                    {...register('dueDate')}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/15">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/15 border border-white/25 hover:bg-white/25 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#9748F5] to-[#F5A4D4] text-white shadow-glow border border-white/30 disabled:opacity-60"
                >
                  {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
