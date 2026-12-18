import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Eye,
  ArrowUpDown,
  RotateCcw,
  Calendar,
} from 'lucide-react';
import AppShell from '../components/layout/AppShell';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { taskService } from '../services/taskService';
import { PRIORITIES, STATUSES, getCategoryStyle } from '../utils/constants';
import { formatDateShort, isOverdue } from '../utils/dates';
import {
  ConfirmDialog,
  EmptyState,
  LoadingSkeleton,
  PriorityBadge,
} from '../components/ui/EditorialPrimitives';
import TaskFormModal from '../components/tasks/TaskFormModal';
import TaskDetailModal from '../components/tasks/TaskDetailModal';

export default function MyTasksPage() {
  const { showToast } = useToast();

  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 250);
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [viewingTask, setViewingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await taskService.list({
        search: debouncedSearch,
        priority: priorityFilter,
        status: statusFilter,
        category: categoryFilter,
        sortBy,
        order,
      });
      setTasks(data.tasks || []);
      setCategories(data.categories || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, priorityFilter, statusFilter, categoryFilter, sortBy, order, showToast]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleOpenCreate = () => {
    setEditingTask(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = (task) => {
    setViewingTask(null);
    setEditingTask(task);
    setFormModalOpen(true);
  };

  const handleSubmitTask = async (payload) => {
    setSubmitting(true);
    try {
      if (editingTask) {
        await taskService.update(editingTask._id, payload);
        showToast('Task updated.');
      } else {
        await taskService.create(payload);
        showToast('Task created.');
      }
      setFormModalOpen(false);
      setEditingTask(null);
      fetchTasks();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (taskId, payload) => {
    try {
      const updated = await taskService.updateStatus(taskId, payload);
      showToast(`Status updated to ${updated.status}.`);
      setViewingTask((prev) => (prev && prev._id === taskId ? updated : prev));
      fetchTasks();
    } catch (err) {
      showToast(err.message, 'error');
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

  const resetFilters = () => {
    setSearchInput('');
    setPriorityFilter('All');
    setStatusFilter('All');
    setCategoryFilter('All');
    setSortBy('createdAt');
    setOrder('desc');
  };

  return (
    <AppShell onQuickCreate={handleOpenCreate}>
      <div className="space-y-6">
        <section className="rounded-[28px] lavender-glass p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#F5A4D4]">
              Smart Task Management
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white mt-1">
              My Tasks
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-4 py-2 rounded-xl bg-[#291052]/40 border border-white/20 text-xs font-semibold text-[#D9B8FF]">
              {tasks.length} Task{tasks.length === 1 ? '' : 's'}
            </span>
            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#9748F5] to-[#F5A4D4] text-white shadow-glow border border-white/30"
            >
              <Plus className="w-4 h-4" />
              New Task
            </button>
          </div>
        </section>

        {/* Search & Filters */}
        <section className="rounded-[24px] lavender-glass p-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-4 relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D9B8FF]" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search tasks..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#291052]/45 border border-white/25 text-sm text-white placeholder:text-[#D9B8FF]/55 focus:outline-none focus:border-[#F5A4D4]"
              />
            </div>

            <div className="lg:col-span-2">
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#291052]/55 border border-white/25 text-xs font-semibold text-white focus:outline-none"
                aria-label="Filter by priority"
              >
                <option value="All">Priority: All</option>
                {PRIORITIES.map((p) => (
                  <option key={p} value={p} className="bg-[#291052]">
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#291052]/55 border border-white/25 text-xs font-semibold text-white focus:outline-none"
                aria-label="Filter by status"
              >
                <option value="All">Status: All</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s} className="bg-[#291052]">
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#291052]/55 border border-white/25 text-xs font-semibold text-white focus:outline-none"
                aria-label="Filter by category"
              >
                <option value="All">Category: All</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat} className="bg-[#291052]">
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2 flex gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="flex-1 px-2.5 py-2.5 rounded-xl bg-[#291052]/55 border border-white/25 text-xs font-semibold text-white focus:outline-none"
                aria-label="Sort tasks"
              >
                <option value="createdAt" className="bg-[#291052]">
                  Created
                </option>
                <option value="dueDate" className="bg-[#291052]">
                  Deadline
                </option>
                <option value="priority" className="bg-[#291052]">
                  Priority
                </option>
              </select>
              <button
                type="button"
                onClick={() => setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
                className="px-2.5 rounded-xl bg-white/15 border border-white/25 hover:bg-white/25"
                title={`Sort order: ${order.toUpperCase()}`}
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={resetFilters}
                className="px-2.5 rounded-xl bg-white/15 border border-white/25 hover:bg-white/25"
                title="Reset filters"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* Task List */}
        <section>
          {loading ? (
            <LoadingSkeleton rows={5} />
          ) : tasks.length === 0 ? (
            <EmptyState
              code="No Matches"
              title="No tasks match your filters"
              description="Try adjusting your search or create a new task."
              actionLabel="Create Task"
              onAction={handleOpenCreate}
            />
          ) : (
            <div className="space-y-3">
              {tasks.map((task, idx) => {
                const overdue = isOverdue(task);
                return (
                  <motion.div
                    key={task._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="rounded-2xl lavender-glass p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-white/20 transition-colors"
                  >
                    <div className="flex-1 min-w-0 space-y-2">
                      <button
                        type="button"
                        onClick={() => setViewingTask(task)}
                        className="text-left group"
                      >
                        <h3
                          className={`font-display text-base sm:text-lg font-bold group-hover:text-[#F5A4D4] transition-colors ${
                            task.status === 'Completed' ? 'line-through opacity-55' : 'text-white'
                          }`}
                        >
                          {task.title}
                        </h3>
                      </button>
                      {task.description && (
                        <p className="text-xs text-[#FFE0E9]/75 line-clamp-1">{task.description}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-2">
                        <PriorityBadge priority={task.priority} />
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getCategoryStyle(
                            task.category
                          )}`}
                        >
                          {task.category || 'General'}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] ${
                            overdue ? 'text-[#FFB7A3] font-semibold' : 'text-[#D9B8FF]'
                          }`}
                        >
                          <Calendar className="w-3 h-3" />
                          {formatDateShort(task.dueDate)}
                          {overdue ? ' · Overdue' : ''}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <select
                        value={task.status}
                        onChange={(e) => handleStatusChange(task._id, { status: e.target.value })}
                        aria-label={`Change status for ${task.title}`}
                        className="px-3 py-2 rounded-xl text-xs font-semibold border border-white/25 bg-[#291052]/55 text-white cursor-pointer focus:outline-none"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s} className="bg-[#291052]">
                            {s}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => setViewingTask(task)}
                        className="p-2 rounded-xl bg-white/15 border border-white/25 hover:bg-white/25"
                        title="View details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(task)}
                        className="p-2 rounded-xl bg-white/15 border border-white/25 hover:bg-[#9748F5]"
                        title="Edit task"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingTask(task)}
                        className="p-2 rounded-xl bg-[#F5A4D4]/20 border border-[#F5A4D4]/45 text-[#FFE0E9] hover:bg-[#F5A4D4] hover:text-[#291052]"
                        title="Delete task"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <TaskFormModal
        open={formModalOpen}
        initialTask={editingTask}
        onClose={() => {
          setFormModalOpen(false);
          setEditingTask(null);
        }}
        onSubmitTask={handleSubmitTask}
        submitting={submitting}
      />

      <TaskDetailModal
        task={viewingTask}
        onClose={() => setViewingTask(null)}
        onEdit={handleOpenEdit}
        onDelete={(task) => setDeletingTask(task)}
        onStatusChange={handleStatusChange}
      />

      <ConfirmDialog
        open={Boolean(deletingTask)}
        title="Delete Task"
        message={`Are you sure you want to permanently remove "${deletingTask?.title}"?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTask(null)}
        loading={deleting}
      />
    </AppShell>
  );
}
