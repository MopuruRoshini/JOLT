import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus, AlertCircle } from 'lucide-react';
import AppShell from '../components/layout/AppShell';
import { useToast } from '../context/ToastContext';
import { taskService } from '../services/taskService';
import { buildMonthGrid, isOverdue, toDateKey } from '../utils/dates';
import {
  ConfirmDialog,
  EmptyState,
  LoadingSkeleton,
  PriorityBadge,
  StatusBadge,
} from '../components/ui/EditorialPrimitives';
import TaskFormModal from '../components/tasks/TaskFormModal';
import TaskDetailModal from '../components/tasks/TaskDetailModal';
import { getCategoryStyle } from '../utils/constants';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarPage() {
  const { showToast } = useToast();

  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedKey, setSelectedKey] = useState(toDateKey(today));

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [viewingTask, setViewingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await taskService.list({ sortBy: 'dueDate', order: 'asc' });
      setTasks(data.tasks || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const tasksByDate = useMemo(() => {
    const map = new Map();
    for (const task of tasks) {
      if (!task.dueDate) continue;
      const key = toDateKey(task.dueDate);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(task);
    }
    return map;
  }, [tasks]);

  const gridCells = useMemo(
    () => buildMonthGrid(viewDate.getFullYear(), viewDate.getMonth()),
    [viewDate]
  );

  const selectedTasks = tasksByDate.get(selectedKey) || [];

  const goPrevMonth = () =>
    setViewDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  const goNextMonth = () =>
    setViewDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  const goToday = () => {
    const now = new Date();
    setViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedKey(toDateKey(now));
  };

  const handleSubmitTask = async (payload) => {
    setSubmitting(true);
    try {
      if (editingTask) {
        await taskService.update(editingTask._id, payload);
        showToast('Task updated.');
      } else {
        await taskService.create({
          ...payload,
          dueDate: payload.dueDate || new Date(`${selectedKey}T17:00:00`).toISOString(),
        });
        showToast('Task scheduled on calendar.');
      }
      setModalOpen(false);
      setEditingTask(null);
      fetchTasks();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    setDeleting(true);
    try {
      await taskService.remove(deletingTask._id);
      showToast('Task deleted.', 'info');
      setDeletingTask(null);
      setViewingTask(null);
      fetchTasks();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const todayKey = toDateKey(today);

  return (
    <AppShell
      onQuickCreate={() => {
        setEditingTask(null);
        setModalOpen(true);
      }}
    >
      <div className="space-y-6">
        <section className="rounded-[28px] lavender-glass p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#F5A4D4]">
              Beautiful Calendar View
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white mt-1">
              {viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrevMonth}
              className="p-2.5 rounded-xl bg-white/15 border border-white/25 hover:bg-white/25"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goToday}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/15 border border-white/25 hover:bg-white/25"
            >
              Today
            </button>
            <button
              type="button"
              onClick={goNextMonth}
              className="p-2.5 rounded-xl bg-white/15 border border-white/25 hover:bg-white/25"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {loading ? (
          <LoadingSkeleton rows={6} />
        ) : (
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-8 rounded-[28px] lavender-glass p-4 sm:p-5">
              <div className="grid grid-cols-7 gap-2 mb-2.5">
                {WEEKDAYS.map((day) => (
                  <div
                    key={day}
                    className="py-2 rounded-xl bg-[#291052]/40 text-xs font-semibold text-[#D9B8FF] text-center"
                  >
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {gridCells.map((cell) => {
                  const dayTasks = tasksByDate.get(cell.key) || [];
                  const isSelected = cell.key === selectedKey;
                  const isToday = cell.key === todayKey;
                  const hasOverdue = dayTasks.some((t) => isOverdue(t));

                  return (
                    <motion.button
                      key={cell.key}
                      type="button"
                      whileHover={{ y: -2 }}
                      onClick={() => setSelectedKey(cell.key)}
                      className={`min-h-[90px] sm:min-h-[108px] p-2 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                        isSelected
                          ? 'bg-gradient-to-br from-[#9748F5]/55 to-[#F5A4D4]/45 border-white/70 shadow-glow'
                          : cell.inMonth
                          ? 'bg-white/12 border-white/20 hover:bg-white/20'
                          : 'bg-[#291052]/25 border-white/10 opacity-45'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-lg ${
                            isToday ? 'bg-gradient-to-r from-[#F5A4D4] to-[#FFB7A3] text-[#291052]' : 'text-white'
                          }`}
                        >
                          {cell.date.getDate()}
                        </span>
                        {hasOverdue && (
                          <span
                            className="w-2 h-2 rounded-full bg-[#FFB7A3]"
                            title="Overdue task"
                          />
                        )}
                      </div>

                      <div className="space-y-1 mt-1.5 w-full">
                        {dayTasks.slice(0, 2).map((t) => {
                          const overdue = isOverdue(t);
                          return (
                            <div
                              key={t._id}
                              className={`px-1.5 py-0.5 rounded-md text-[10px] font-medium truncate ${
                                t.status === 'Completed'
                                  ? 'bg-white/15 line-through opacity-70'
                                  : overdue
                                  ? 'bg-[#FFB7A3] text-[#291052] font-semibold'
                                  : 'bg-[#6735D8]/70 text-white'
                              }`}
                            >
                              {t.title}
                            </div>
                          );
                        })}
                        {dayTasks.length > 2 && (
                          <span className="block text-[9px] text-[#FFE0E9] pl-1">
                            +{dayTasks.length - 2} more
                          </span>
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <aside className="xl:col-span-4 rounded-[28px] lavender-glass p-6 space-y-5">
              <div className="border-b border-white/15 pb-4 flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-[#FFB7A3]">
                    Selected Date
                  </span>
                  <h2 className="font-display text-2xl font-bold text-white mt-0.5">
                    {new Date(`${selectedKey}T12:00:00`).toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingTask(null);
                    setModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#9748F5] to-[#F5A4D4] text-white shadow-glow"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Schedule
                </button>
              </div>

              {selectedTasks.length === 0 ? (
                <EmptyState
                  code="Open Day"
                  title="No deadlines scheduled"
                  description="Select a date on the calendar or schedule a task for this day."
                />
              ) : (
                <ul className="space-y-3">
                  {selectedTasks.map((task) => {
                    const overdue = isOverdue(task);
                    return (
                      <li
                        key={task._id}
                        className="rounded-2xl bg-[#291052]/40 border border-white/20 p-4 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setViewingTask(task)}
                            className="text-left font-display font-bold text-sm text-white hover:text-[#F5A4D4]"
                          >
                            {task.title}
                          </button>
                          {overdue && (
                            <AlertCircle className="w-4 h-4 text-[#FFB7A3] shrink-0" />
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <PriorityBadge priority={task.priority} />
                          <StatusBadge status={task.status} />
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getCategoryStyle(
                              task.category
                            )}`}
                          >
                            {task.category}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </aside>
          </section>
        )}
      </div>

      <TaskFormModal
        open={modalOpen}
        initialTask={
          editingTask || {
            title: '',
            description: '',
            priority: 'Medium',
            status: 'To Do',
            category: 'General',
            dueDate: `${selectedKey}T17:00:00`,
          }
        }
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmitTask={handleSubmitTask}
        submitting={submitting}
      />

      <TaskDetailModal
        task={viewingTask}
        onClose={() => setViewingTask(null)}
        onEdit={(task) => {
          setViewingTask(null);
          setEditingTask(task);
          setModalOpen(true);
        }}
        onDelete={(task) => setDeletingTask(task)}
        onStatusChange={async (id, payload) => {
          try {
            const updated = await taskService.updateStatus(id, payload);
            setViewingTask(updated);
            showToast(`Status updated to ${updated.status}.`);
            fetchTasks();
          } catch (err) {
            showToast(err.message, 'error');
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(deletingTask)}
        title="Delete Scheduled Task"
        message={`Remove "${deletingTask?.title}" permanently?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTask(null)}
        loading={deleting}
      />
    </AppShell>
  );
}
