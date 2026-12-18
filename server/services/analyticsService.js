const Task = require('../models/Task');
const Activity = require('../models/Activity');

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function formatDayKey(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

async function getOverviewStats(userId) {
  const now = new Date();
  const todayStart = startOfDay(now);
  const weekAgo = new Date(todayStart);
  weekAgo.setDate(weekAgo.getDate() - 6);

  const [tasks, recentActivities] = await Promise.all([
    Task.find({ userId }).lean(),
    Activity.find({ userId }).sort({ timestamp: -1 }).limit(8).lean(),
  ]);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
  const pendingTasks = tasks.filter((t) => t.status === 'To Do').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'In Progress').length;
  const overdueTasks = tasks.filter(
    (t) => t.status !== 'Completed' && t.dueDate && new Date(t.dueDate) < todayStart
  ).length;

  const completionPercentage =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const weeklyCompleted = tasks.filter(
    (t) =>
      t.status === 'Completed' &&
      t.completedAt &&
      new Date(t.completedAt) >= weekAgo
  ).length;

  const weeklyCreated = tasks.filter(
    (t) => t.createdAt && new Date(t.createdAt) >= weekAgo
  ).length;

  const upcomingDeadlines = tasks
    .filter((t) => t.status !== 'Completed' && t.dueDate)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 6);

  return {
    totalTasks,
    completedTasks,
    pendingTasks,
    inProgressTasks,
    overdueTasks,
    completionPercentage,
    weeklyProductivity: {
      completedThisWeek: weeklyCompleted,
      createdThisWeek: weeklyCreated,
      efficiencyRate:
        weeklyCreated > 0
          ? Math.min(100, Math.round((weeklyCompleted / weeklyCreated) * 100))
          : weeklyCompleted > 0
          ? 100
          : 0,
    },
    upcomingDeadlines,
    recentActivities,
  };
}

async function getProductivitySeries(userId) {
  const tasks = await Task.find({ userId }).lean();
  const now = new Date();
  const todayStart = startOfDay(now);

  // Daily trend for the last 7 days
  const dailyMap = new Map();
  const dailyTrend = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(todayStart);
    d.setDate(d.getDate() - i);
    const key = formatDayKey(d);
    const entry = {
      date: key,
      label: d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
      shortDay: d.toLocaleDateString('en-US', { weekday: 'short' }),
      completed: 0,
      created: 0,
    };
    dailyMap.set(key, entry);
    dailyTrend.push(entry);
  }

  for (const task of tasks) {
    if (task.createdAt) {
      const cKey = formatDayKey(task.createdAt);
      if (dailyMap.has(cKey)) {
        dailyMap.get(cKey).created += 1;
      }
    }
    if (task.status === 'Completed' && task.completedAt) {
      const compKey = formatDayKey(task.completedAt);
      if (dailyMap.has(compKey)) {
        dailyMap.get(compKey).completed += 1;
      }
    }
  }

  // Weekly trend across the last 4 weeks (W-3 to Current)
  const weeklyTrend = [];
  for (let w = 3; w >= 0; w -= 1) {
    const weekEnd = new Date(todayStart);
    weekEnd.setDate(weekEnd.getDate() - w * 7 + 1);
    const weekStart = new Date(weekEnd);
    weekStart.setDate(weekStart.getDate() - 7);

    const created = tasks.filter(
      (t) => t.createdAt && new Date(t.createdAt) >= weekStart && new Date(t.createdAt) < weekEnd
    ).length;

    const completed = tasks.filter(
      (t) =>
        t.status === 'Completed' &&
        t.completedAt &&
        new Date(t.completedAt) >= weekStart &&
        new Date(t.completedAt) < weekEnd
    ).length;

    weeklyTrend.push({
      week: w === 0 ? 'This Week' : `${w}w ago`,
      created,
      completed,
      completionRatio: created > 0 ? Math.round((completed / created) * 100) : completed > 0 ? 100 : 0,
    });
  }

  return {
    dailyTrend,
    weeklyTrend,
  };
}

async function getDistributionStats(userId) {
  const tasks = await Task.find({ userId }).lean();

  const priorityOrder = ['Critical', 'High', 'Medium', 'Low'];
  const priorityMap = { Critical: 0, High: 0, Medium: 0, Low: 0 };
  const statusMap = { 'To Do': 0, 'In Progress': 0, Completed: 0 };
  const categoryMap = new Map();

  for (const task of tasks) {
    if (priorityMap[task.priority] !== undefined) {
      priorityMap[task.priority] += 1;
    }
    if (statusMap[task.status] !== undefined) {
      statusMap[task.status] += 1;
    }
    const cat = task.category || 'General';
    if (!categoryMap.has(cat)) {
      categoryMap.set(cat, { category: cat, total: 0, completed: 0, pending: 0 });
    }
    const catEntry = categoryMap.get(cat);
    catEntry.total += 1;
    if (task.status === 'Completed') {
      catEntry.completed += 1;
    } else {
      catEntry.pending += 1;
    }
  }

  const priorityDistribution = priorityOrder.map((priority) => ({
    name: priority,
    count: priorityMap[priority],
  }));

  const categoryBreakdown = Array.from(categoryMap.values()).sort((a, b) => b.total - a.total);

  const completedVsPending = [
    { name: 'Completed', count: statusMap.Completed },
    { name: 'In Progress', count: statusMap['In Progress'] },
    { name: 'To Do', count: statusMap['To Do'] },
  ];

  return {
    priorityDistribution,
    categoryBreakdown,
    completedVsPending,
    totals: {
      completed: statusMap.Completed,
      pending: statusMap['To Do'] + statusMap['In Progress'],
    },
  };
}

module.exports = {
  getOverviewStats,
  getProductivitySeries,
  getDistributionStats,
};
