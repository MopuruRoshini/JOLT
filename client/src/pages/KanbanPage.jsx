import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { GripVertical, Plus, Calendar } from 'lucide-react';
import AppShell from '../components/layout/AppShell';
import { useToast } from '../context/ToastContext';
import { taskService } from '../services/taskService';
import { KANBAN_COLUMNS, getCategoryStyle } from '../utils/constants';
import { formatDateShort, isOverdue } from '../utils/dates';
import { ConfirmDialog, LoadingSkeleton, PriorityBadge } from '../components/ui/EditorialPrimitives';
import TaskFormModal from '../components/tasks/TaskFormModal';
import TaskDetailModal from '../components/tasks/TaskDetailModal';

const COLUMN_ACCENTS = {
  Backlog: 'from-[#6735D8] to-[#9748F5]',
  'In Progress': 'from-[#9748F5] to-[#F5A4D4]',
  Review: 'from-[#F5A4D4] to-[#FFB7A3]',
  Completed: 'from-[#6735D8] to-[#D9B8FF]',
};

export default function KanbanPage() {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [draggedId, setDraggedId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [defaultColumn, setDefaultColumn] = useState('Backlog');
  const [editingTask, setEditingTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [viewingTask, setViewingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchBoard = useCallback(async () => {
    setLoading(true);
    try {
      const data = await taskService.list({ sortBy: 'createdAt', order: 'desc' });
      setTasks(data.tasks || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchBoard();
  }, [fetchBoard]);

  const moveTaskToColumn = async (taskId, targetColumn) => {
    const existing = tasks.find((t) => t._id === taskId);
    if (!existing || existing.kanbanColumn === targetColumn) return;

    const previousTasks = tasks;
    setTasks((prev) =>
      prev.map((t) => (t._id === taskId ? { ...t, kanbanColumn: targetColumn } : t))
    );

    try {
      const updated = await taskService.updateStatus(taskId, { kanbanColumn: targetColumn });
      setTasks((prev) => prev.map((t) => (t._id === taskId ? updated : t)));
      showToast(`Moved "${updated.title}" to ${targetColumn}.`);
    } catch (err) {
      setTasks(previousTasks);
      showToast(err.message, 'error');
    }
  };

  const handleDragStart = (e, taskId) => {
    setDraggedId(taskId);
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, column) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumn !== column) {
      setDragOverColumn(column);
    }
  };

  const handleDrop = async (e, column) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggedId;
    setDraggedId(null);
    setDragOverColumn(null);
    if (taskId) {
      await moveTaskToColumn(taskId, column);
    }
  };

  const handleOpenCreate = (column = 'Backlog') => {
    setEditingTask(null);
    setDefaultColumn(column);
    setModalOpen(true);
  };

  const handleSubmitTask = async (payload) => {
    setSubmitting(true);
    try {
      if (editingTask) {
        await taskService.update(editingTask._id, payload);
        showToast('Task updated.');
      } else {
        await taskService.create(payload);
        showToast('Task added to board.');
      }
      setModalOpen(false);
      setEditingTask(null);
      fetchBoard();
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
      fetchBoard();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppShell onQuickCreate={() => handleOpenCreate('Backlog')}>
      <div className="space-y-6">
        <section className="rounded-[28px] lavender-glass p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#F5A4D4]">
              Workflow Board
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white mt-1">
              Kanban Board
            </h1>
          </div>
          <p className="text-xs text-[#FFE0E9]/80">
            Drag cards across columns to persist stage changes directly to MongoDB.
          </p>
        </section>

        {loading ? (
          <LoadingSkeleton rows={5} />
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
            {KANBAN_COLUMNS.map((column) => {
              const colTasks = tasks.filter((t) => (t.kanbanColumn || 'Backlog') === column);
              const isDropActive = dragOverColumn === column;

              return (
                <div
                  key={column}
                  onDragOver={(e) => handleDragOver(e, column)}
                  onDragLeave={() => setDragOverColumn(null)}
                  onDrop={(e) => handleDrop(e, column)}
                  className={`min-w-0 rounded-[26px] lavender-glass min-h-[460px] flex flex-col overflow-hidden transition-all ${
                    isDropActive ? 'ring-2 ring-[#F5A4D4] scale-[1.01]' : ''
                  }`}
                >
                  <div className="p-4 border-b border-white/20 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-3 h-3 rounded-full bg-gradient-to-r ${COLUMN_ACCENTS[column]}`}
                      />
                      <h2 className="font-display text-base font-bold text-white">{column}</h2>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white/15 text-[#FFE0E9]">
                        {colTasks.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleOpenCreate(column)}
                        className="p-1.5 rounded-xl bg-white/15 border border-white/25 hover:bg-white/25"
                        title={`Add task to ${column}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="p-3.5 space-y-3 flex-1">
                    {colTasks.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-white/25 p-6 text-center text-xs text-[#D9B8FF]/70">
                        Drop card here
                      </div>
                    ) : (
                      colTasks.map((task) => {
                        const overdue = isOverdue(task);
                        return (
                          <motion.article
                            key={task._id}
                            layout
                            draggable
                            onDragStart={(e) => handleDragStart(e, task._id)}
                            onDragEnd={() => {
                              setDraggedId(null);
                              setDragOverColumn(null);
                            }}
                            whileHover={{ y: -2 }}
                            className={`rounded-2xl bg-[#291052]/45 border border-white/25 p-4 shadow-glass-sm cursor-grab active:cursor-grabbing ${
                              draggedId === task._id ? 'opacity-50' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2 mb-2.5">
                              <PriorityBadge priority={task.priority} />
                              <GripVertical className="w-4 h-4 text-[#D9B8FF]/50 shrink-0" />
                            </div>

                            <button
                              type="button"
                              onClick={() => setViewingTask(task)}
                              className="text-left w-full"
                            >
                              <h3 className="font-display text-sm font-bold text-white hover:text-[#F5A4D4] leading-snug">
                                {task.title}
                              </h3>
                            </button>

                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getCategoryStyle(
                                  task.category
                                )}`}
                              >
                                {task.category || 'General'}
                              </span>
                            </div>

                            <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between gap-2">
                              <span
                                className={`inline-flex items-center gap-1 text-[11px] ${
                                  overdue ? 'text-[#FFB7A3] font-semibold' : 'text-[#D9B8FF]'
                                }`}
                              >
                                <Calendar className="w-3 h-3" />
                                {task.dueDate ? formatDateShort(task.dueDate) : 'No date'}
                              </span>

                              <select
                                value={task.kanbanColumn || 'Backlog'}
                                onChange={(e) => moveTaskToColumn(task._id, e.target.value)}
                                aria-label={`Move ${task.title} to column`}
                                className="px-2 py-1 rounded-lg text-[10px] font-semibold border border-white/25 bg-[#291052]/65 text-white focus:outline-none cursor-pointer"
                              >
                                {KANBAN_COLUMNS.map((col) => (
                                  <option key={col} value={col} className="bg-[#291052]">
                                    {col}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </motion.article>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        )}
      </div>

      <TaskFormModal
        open={modalOpen}
        initialTask={editingTask}
        defaultColumn={defaultColumn}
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
            fetchBoard();
          } catch (err) {
            showToast(err.message, 'error');
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(deletingTask)}
        title="Delete Task"
        message={`Delete "${deletingTask?.title}" permanently?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTask(null)}
        loading={deleting}
      />
    </AppShell>
  );
}
