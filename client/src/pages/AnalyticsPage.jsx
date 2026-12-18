import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';
import AppShell from '../components/layout/AppShell';
import { useToast } from '../context/ToastContext';
import { analyticsService } from '../services/analyticsService';
import { AnimatedNumber, EmptyState, LoadingSkeleton } from '../components/ui/EditorialPrimitives';

const PRIORITY_COLORS = {
  Critical: '#F5A4D4',
  High: '#FFB7A3',
  Medium: '#9748F5',
  Low: '#D9B8FF',
};

const STATUS_COLORS = ['#9748F5', '#F5A4D4', '#FFB7A3'];

export default function AnalyticsPage() {
  const { showToast } = useToast();
  const [overview, setOverview] = useState(null);
  const [productivity, setProductivity] = useState(null);
  const [distribution, setDistribution] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, prod, dist] = await Promise.all([
        analyticsService.getOverview(),
        analyticsService.getProductivity(),
        analyticsService.getDistribution(),
      ]);
      setOverview(ov);
      setProductivity(prod);
      setDistribution(dist);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  return (
    <AppShell>
      <div className="space-y-6">
        <section className="rounded-[28px] lavender-glass p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#F5A4D4]">
              Track Progress
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white mt-1">
              Productivity Analytics
            </h1>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total', value: overview?.totalTasks ?? 0 },
              { label: 'Completed', value: overview?.completedTasks ?? 0 },
              { label: 'Pending', value: (overview?.pendingTasks ?? 0) + (overview?.inProgressTasks ?? 0) },
              { label: 'Overdue', value: overview?.overdueTasks ?? 0 },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl bg-[#291052]/40 border border-white/20 px-4 py-2.5 text-center">
                <span className="block text-[10px] text-[#D9B8FF]">{item.label}</span>
                <span className="font-display text-xl font-bold text-white">
                  <AnimatedNumber value={item.value} />
                </span>
              </div>
            ))}
          </div>
        </section>

        {loading ? (
          <LoadingSkeleton rows={6} />
        ) : overview?.totalTasks === 0 ? (
          <EmptyState
            code="No Data Yet"
            title="Create tasks to unlock analytics"
            description="Your completion trends, priority mix, and category breakdowns will appear automatically."
          />
        ) : (
          <>
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="lg:col-span-7 rounded-[28px] lavender-glass p-6"
              >
                <h2 className="font-display text-xl font-bold text-white mb-4">
                  7-Day Completion Trends
                </h2>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={productivity?.dailyTrend || []}>
                      <defs>
                        <linearGradient id="anaCreated" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#D9B8FF" stopOpacity={0.5} />
                          <stop offset="95%" stopColor="#D9B8FF" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="anaDone" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#F5A4D4" stopOpacity={0.6} />
                          <stop offset="95%" stopColor="#F5A4D4" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="shortDay" tick={{ fill: '#D9B8FF', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis allowDecimals={false} tick={{ fill: '#D9B8FF', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(41, 16, 82, 0.92)',
                          border: '1px solid rgba(255,255,255,0.3)',
                          borderRadius: '14px',
                          color: '#FFFFFF',
                          fontSize: '12px',
                        }}
                      />
                      <Legend
                        wrapperStyle={{ color: '#FFE0E9', fontSize: '12px' }}
                        formatter={(value) => <span style={{ color: '#FFE0E9' }}>{value}</span>}
                      />
                      <Area type="monotone" dataKey="created" name="Created" stroke="#D9B8FF" strokeWidth={2.5} fill="url(#anaCreated)" />
                      <Area type="monotone" dataKey="completed" name="Completed" stroke="#F5A4D4" strokeWidth={2.5} fill="url(#anaDone)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.06 }}
                className="lg:col-span-5 rounded-[28px] lavender-glass p-6"
              >
                <h2 className="font-display text-xl font-bold text-white mb-4">
                  Weekly Productivity
                </h2>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={productivity?.weeklyTrend || []}>
                      <XAxis dataKey="week" tick={{ fill: '#D9B8FF', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis allowDecimals={false} tick={{ fill: '#D9B8FF', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(41, 16, 82, 0.92)',
                          border: '1px solid rgba(255,255,255,0.3)',
                          borderRadius: '14px',
                          color: '#FFFFFF',
                          fontSize: '12px',
                        }}
                      />
                      <Legend
                        wrapperStyle={{ color: '#FFE0E9', fontSize: '12px' }}
                        formatter={(value) => <span style={{ color: '#FFE0E9' }}>{value}</span>}
                      />
                      <Bar dataKey="created" name="Created" fill="#9748F5" radius={[8, 8, 0, 0]} />
                      <Bar dataKey="completed" name="Completed" fill="#FFB7A3" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-4 rounded-[28px] lavender-glass p-6">
                <h2 className="font-display text-xl font-bold text-white mb-4">
                  Priority Distribution
                </h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={distribution?.priorityDistribution || []} layout="vertical">
                      <XAxis type="number" allowDecimals={false} tick={{ fill: '#D9B8FF', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis type="category" dataKey="name" width={72} tick={{ fill: '#FFE0E9', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(41, 16, 82, 0.92)',
                          border: '1px solid rgba(255,255,255,0.3)',
                          borderRadius: '14px',
                          color: '#FFFFFF',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="count" name="Tasks" radius={[0, 8, 8, 0]}>
                        {(distribution?.priorityDistribution || []).map((entry) => (
                          <Cell key={entry.name} fill={PRIORITY_COLORS[entry.name] || '#9748F5'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-4 rounded-[28px] lavender-glass p-6">
                <h2 className="font-display text-xl font-bold text-white mb-4">
                  Completed vs. Pending
                </h2>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={distribution?.completedVsPending || []}
                        dataKey="count"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={80}
                        stroke="rgba(255,255,255,0.35)"
                        strokeWidth={2}
                      >
                        {(distribution?.completedVsPending || []).map((entry, idx) => (
                          <Cell key={entry.name} fill={STATUS_COLORS[idx % STATUS_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(41, 16, 82, 0.92)',
                          border: '1px solid rgba(255,255,255,0.3)',
                          borderRadius: '14px',
                          color: '#FFFFFF',
                          fontSize: '12px',
                        }}
                      />
                      <Legend
                        wrapperStyle={{ color: '#FFE0E9', fontSize: '12px' }}
                        formatter={(value) => <span style={{ color: '#FFE0E9' }}>{value}</span>}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-center text-xs text-[#FFE0E9] mt-2">
                  Completion Rate: <strong className="text-white">{overview?.completionPercentage ?? 0}%</strong>
                </p>
              </div>

              <div className="lg:col-span-4 rounded-[28px] lavender-glass p-6">
                <h2 className="font-display text-xl font-bold text-white mb-4">
                  Category Breakdown
                </h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={distribution?.categoryBreakdown || []}>
                      <XAxis dataKey="category" tick={{ fill: '#D9B8FF', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis allowDecimals={false} tick={{ fill: '#D9B8FF', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(41, 16, 82, 0.92)',
                          border: '1px solid rgba(255,255,255,0.3)',
                          borderRadius: '14px',
                          color: '#FFFFFF',
                          fontSize: '12px',
                        }}
                      />
                      <Legend
                        wrapperStyle={{ color: '#FFE0E9', fontSize: '12px' }}
                        formatter={(value) => <span style={{ color: '#FFE0E9' }}>{value}</span>}
                      />
                      <Bar dataKey="completed" stackId="a" name="Completed" fill="#9748F5" />
                      <Bar dataKey="pending" stackId="a" name="Pending" fill="#F5A4D4" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
