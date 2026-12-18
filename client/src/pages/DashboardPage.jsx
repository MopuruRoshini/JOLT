import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { ArrowUpRight, Plus, Clock, CheckCircle2, Sparkles } from 'lucide-react';
import AppShell from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { analyticsService } from '../services/analyticsService';
import { taskService } from '../services/taskService';
import {
  AnimatedNumber,
  EmptyState,
  LoadingSkeleton,
  PriorityBadge,
  StatusBadge,
} from '../components/ui/EditorialPrimitives';
import TaskFormModal from '../components/tasks/TaskFormModal';
import { formatDateShort, formatRelativeTimestamp, isOverdue } from '../utils/dates';
import { PRIORITIES } from '../utils/constants';

export default function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [overview, setOverview] = useState(null);
  const [productivity, setProductivity] = useState(null);
  const [loading, setLoading] = useState(true);

  const [quickTitle, setQuickTitle] = useState('');
  const [quickPriority, setQuickPriority] = useState('Medium');
  const [quickSubmitting, setQuickSubmitting] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalSubmitting, setModalSubmitting] = useState(false);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [ovData, prodData] = await Promise.all([
        analyticsService.getOverview(),
        analyticsService.getProductivity(),
      ]);
      setOverview(ovData);
      setProductivity(prodData);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    setQuickSubmitting(true);
    try {
      await taskService.create({
        title: quickTitle.trim(),
        priority: quickPriority,
        status: 'To Do',
      });
      setQuickTitle('');
      showToast('Task added to your workspace.');
      fetchDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setQuickSubmitting(false);
    }
  };

  const handleCreateTask = async (payload) => {
    setModalSubmitting(true);
    try {
      await taskService.create(payload);
      setModalOpen(false);
      showToast('Task created successfully.');
      fetchDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setModalSubmitting(false);
    }
  };

  const handleMarkDone = async (taskId) => {
    try {
      await taskService.updateStatus(taskId, { status: 'Completed' });
      showToast('Task completed!');
      fetchDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const firstName = user?.name?.split(' ')[0] || 'Creator';
  const completionPct = overview?.completionPercentage ?? 0;
  const ringR = 50;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC - (completionPct / 100) * ringC;

  return (
    <AppShell onQuickCreate={() => setModalOpen(true)}>
      <div className="space-y-6">
        {/* Welcome Hero & Circular Progress Glass Panel */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 rounded-[28px] lavender-glass p-6 sm:p-8 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-semibold text-[#FFE0E9]">
                <Sparkles className="w-3.5 h-3.5 text-[#FFB7A3]" />
                Work Smarter. Live Better.
              </span>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
                Welcome back,{' '}
                <span className="bg-gradient-to-r from-[#D9B8FF] via-[#F5A4D4] to-[#FFB7A3] bg-clip-text text-transparent">
                  {firstName}
                </span>
              </h1>
              <p className="text-sm sm:text-base text-[#FFE0E9]/85 max-w-xl">
                {loading
                  ? 'Syncing your live workspace...'
                  : `You have ${overview?.pendingTasks ?? 0} pending and ${
                      overview?.inProgressTasks ?? 0
                    } in-progress tasks${
                      overview?.overdueTasks
                        ? `, with ${overview.overdueTasks} overdue deadline${
                            overview.overdueTasks > 1 ? 's' : ''
                          } to prioritize.`
                        : ' — everything is on schedule.'
                    }`}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-6 mt-6 border-t border-white/15">
              {[
                { label: 'Total', value: overview?.totalTasks ?? 0, color: 'text-white' },
                { label: 'Completed', value: overview?.completedTasks ?? 0, color: 'text-[#D9B8FF]' },
                { label: 'In Progress', value: overview?.inProgressTasks ?? 0, color: 'text-[#F5A4D4]' },
                { label: 'Pending', value: overview?.pendingTasks ?? 0, color: 'text-[#FFE0E9]' },
                { label: 'Overdue', value: overview?.overdueTasks ?? 0, color: 'text-[#FFB7A3]' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl bg-[#291052]/35 border border-white/15 p-3.5"
                >
                  <span className="block text-[11px] font-medium text-[#D9B8FF]">{stat.label}</span>
                  <span className={`font-display text-2xl font-bold mt-1 block ${stat.color}`}>
                    {loading ? '—' : <AnimatedNumber value={stat.value} />}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 rounded-[28px] lavender-glass p-6 sm:p-8 flex flex-col justify-between items-center text-center">
            <div className="w-full flex items-center justify-between text-xs font-semibold text-[#FFE0E9]">
              <span>Completion Progress</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#9748F5]/45 border border-white/25">
                +{overview?.weeklyProductivity?.completedThisWeek ?? 0} this week
              </span>
            </div>

            <div className="relative my-5">
              <svg className="w-36 h-36 -rotate-90" viewBox="0 0 120 120">
                <defs>
                  <linearGradient id="dashRingGrad" x1="0" y1="0" x2="120" y2="120">
                    <stop offset="0%" stopColor="#D9B8FF" />
                    <stop offset="50%" stopColor="#F5A4D4" />
                    <stop offset="100%" stopColor="#FFB7A3" />
                  </linearGradient>
                </defs>
                <circle
                  cx="60"
                  cy="60"
                  r={ringR}
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="12"
                  fill="none"
                />
                <motion.circle
                  cx="60"
                  cy="60"
                  r={ringR}
                  stroke="url(#dashRingGrad)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={ringC}
                  initial={{ strokeDashoffset: ringC }}
                  animate={{ strokeDashoffset: ringOffset }}
                  transition={{ duration: 0.85, ease: 'easeOut' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-3xl font-extrabold text-white">
                  <AnimatedNumber value={completionPct} suffix="%" />
                </span>
                <span className="text-[11px] text-[#D9B8FF]">Complete</span>
              </div>
            </div>

            <div className="w-full rounded-2xl bg-[#291052]/35 border border-white/15 px-4 py-3 flex items-center justify-between text-xs">
              <span className="text-[#D9B8FF]">Weekly Efficiency</span>
              <span className="font-bold text-[#FFB7A3]">
                {overview?.weeklyProductivity?.efficiencyRate ?? 0}%
              </span>
            </div>
          </div>
        </section>

        {/* Quick Add Glass Bar */}
        <section className="rounded-[24px] lavender-glass p-4">
          <form onSubmit={handleQuickAdd} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder="Quick add a task to your day..."
              className="flex-1 px-4 py-3 rounded-xl bg-[#291052]/40 border border-white/25 text-sm text-white placeholder:text-[#D9B8FF]/60 focus:outline-none focus:border-[#F5A4D4]"
            />
            <select
              value={quickPriority}
              onChange={(e) => setQuickPriority(e.target.value)}
              className="px-4 py-3 rounded-xl bg-[#291052]/55 border border-white/25 text-xs font-semibold text-white focus:outline-none"
              aria-label="Quick task priority"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p} className="bg-[#291052] text-white">
                  {p}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={quickSubmitting || !quickTitle.trim()}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#9748F5] to-[#F5A4D4] text-white shadow-glow border border-white/30 disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              {quickSubmitting ? 'Adding...' : 'Quick Add'}
            </button>
          </form>
        </section>

        {/* Weekly Activity Chart + Upcoming Deadlines */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-[28px] lavender-glass p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-widest text-[#D9B8FF]">
                  7-Day Trend
                </span>
                <h2 className="font-display text-2xl font-bold text-white">Weekly Productivity</h2>
              </div>
              <Link
                to="/analytics"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#F5A4D4] hover:text-white"
              >
                Full Analytics <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <LoadingSkeleton rows={4} />
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={productivity?.dailyTrend || []}>
                    <defs>
                      <linearGradient id="joltGradCreated" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#9748F5" stopOpacity={0.55} />
                        <stop offset="95%" stopColor="#9748F5" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="joltGradCompleted" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#F5A4D4" stopOpacity={0.65} />
                        <stop offset="95%" stopColor="#F5A4D4" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="shortDay"
                      tick={{ fill: '#D9B8FF', fontSize: 11 }}
                      axisLine={{ stroke: 'rgba(255,255,255,0.2)' }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#D9B8FF', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(41, 16, 82, 0.92)',
                        border: '1px solid rgba(255,255,255,0.3)',
                        borderRadius: '14px',
                        color: '#FFFFFF',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="created"
                      name="Created"
                      stroke="#D9B8FF"
                      strokeWidth={2.5}
                      fill="url(#joltGradCreated)"
                    />
                    <Area
                      type="monotone"
                      dataKey="completed"
                      name="Completed"
                      stroke="#F5A4D4"
                      strokeWidth={2.5}
                      fill="url(#joltGradCompleted)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 rounded-[28px] lavender-glass p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-widest text-[#FFB7A3]">
                  Schedule
                </span>
                <h2 className="font-display text-2xl font-bold text-white">Upcoming Deadlines</h2>
              </div>
              <Link
                to="/calendar"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#F5A4D4] hover:text-white"
              >
                Calendar <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <LoadingSkeleton rows={4} />
            ) : !overview?.upcomingDeadlines?.length ? (
              <EmptyState
                code="All Clear"
                title="No pending deadlines"
                description="Tasks with due dates will appear here automatically."
                actionLabel="Create Task"
                onAction={() => setModalOpen(true)}
              />
            ) : (
              <ul className="space-y-3">
                {overview.upcomingDeadlines.map((task) => {
                  const overdue = isOverdue(task);
                  return (
                    <li
                      key={task._id}
                      className="rounded-2xl bg-[#291052]/35 border border-white/15 p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{task.title}</p>
                        <div className="flex flex-wrap items-center gap-2">
                          <PriorityBadge priority={task.priority} />
                          <StatusBadge status={task.status} />
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] ${
                              overdue ? 'text-[#FFB7A3] font-semibold' : 'text-[#D9B8FF]'
                            }`}
                          >
                            <Clock className="w-3 h-3" />
                            {formatDateShort(task.dueDate)}
                            {overdue ? ' (Overdue)' : ''}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleMarkDone(task._id)}
                        className="p-2 rounded-xl bg-white/15 border border-white/25 text-[#F5A4D4] hover:bg-[#9748F5] hover:text-white transition-colors shrink-0"
                        title="Mark completed"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        {/* Recent Activity */}
        <section className="rounded-[28px] lavender-glass p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-white">Recent Activity</h2>
            <Link to="/tasks" className="text-xs font-semibold text-[#F5A4D4] hover:text-white">
              View All Tasks →
            </Link>
          </div>
          {loading ? (
            <LoadingSkeleton rows={2} />
          ) : !overview?.recentActivities?.length ? (
            <p className="text-xs text-[#D9B8FF]/80">
              No activity yet — create or update a task to track progress here.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {overview.recentActivities.slice(0, 4).map((act) => (
                <div
                  key={act._id}
                  className="rounded-2xl bg-[#291052]/35 border border-white/15 p-3.5 flex flex-col justify-between gap-2"
                >
                  <p className="text-xs text-[#FFE0E9] leading-snug">{act.description}</p>
                  <span className="text-[10px] text-[#D9B8FF]/75">
                    {formatRelativeTimestamp(act.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <TaskFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmitTask={handleCreateTask}
        submitting={modalSubmitting}
      />
    </AppShell>
  );
}
