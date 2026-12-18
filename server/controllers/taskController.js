const Task = require('../models/Task');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { logActivity } = require('../services/activityService');

const PRIORITY_WEIGHT = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function checkTaskFieldConflict(status, kanbanColumn) {
  // Only validate when BOTH fields are explicitly supplied; otherwise
  // resolveStatusAndColumn will derive the missing one, and checking
  // against an absent field produces false positives.
  if (status === undefined || kanbanColumn === undefined) {
    return [];
  }

  // Column-driven status expectations
  if (kanbanColumn === 'Backlog') {
    if (status !== 'To Do') {
      return [
        `Cannot combine status "${status}" with kanbanColumn "${kanbanColumn}": "Backlog requires status "To Do".`,
      ];
    }
  }
  if (kanbanColumn === 'In Progress' || kanbanColumn === 'Review') {
    if (status !== 'In Progress') {
      return [
        `Cannot combine status "${status}" with kanbanColumn "${kanbanColumn}": "In Progress"/"Review" require status "In Progress".`,
      ];
    }
  }
  if (kanbanColumn === 'Completed') {
    if (status !== 'Completed') {
      return [
        `Cannot combine status "${status}" with kanbanColumn "${kanbanColumn}": "Completed requires status "Completed".`,
      ];
    }
  }

  // Status-driven column expectations
  if (status === 'To Do') {
    if (kanbanColumn !== 'Backlog') {
      return [
        `Cannot combine status "To Do" with kanbanColumn "${kanbanColumn}": "To Do" requires kanbanColumn "Backlog".`,
      ];
    }
  }
  if (status === 'In Progress') {
    if (kanbanColumn !== 'In Progress' && kanbanColumn !== 'Review') {
      return [
        `Cannot combine status "In Progress" with kanbanColumn "${kanbanColumn}": "In Progress" requires kanbanColumn "In Progress" or "Review".`,
      ];
    }
  }
  if (status === 'Completed') {
    if (kanbanColumn !== 'Completed') {
      return [
        `Cannot combine status "Completed" with kanbanColumn "${kanbanColumn}": "Completed requires kanbanColumn "Completed".`,
      ];
    }
  }

  return [];
}

function resolveStatusAndColumn({ status, kanbanColumn, currentColumn }) {
  let nextStatus = status;
  let nextColumn = kanbanColumn;

  if (kanbanColumn && !status) {
    if (kanbanColumn === 'Backlog') nextStatus = 'To Do';
    else if (kanbanColumn === 'In Progress' || kanbanColumn === 'Review') nextStatus = 'In Progress';
    else if (kanbanColumn === 'Completed') nextStatus = 'Completed';
  } else if (status && !kanbanColumn) {
    if (status === 'To Do') nextColumn = 'Backlog';
    else if (status === 'In Progress') {
      nextColumn = currentColumn === 'Review' ? 'Review' : 'In Progress';
    } else if (status === 'Completed') nextColumn = 'Completed';
  }

  return { status: nextStatus, kanbanColumn: nextColumn };
}

async function findOwnedTask(taskId, userId) {
  const task = await Task.findById(taskId);
  if (!task) {
    throw new AppError('Task not found.', 404);
  }
  if (task.userId.toString() !== userId.toString()) {
    throw new AppError('You are not authorized to access this task.', 403);
  }
  return task;
}

exports.getTasks = asyncHandler(async (req, res) => {
  const {
    search,
    priority,
    status,
    kanbanColumn,
    category,
    sortBy = 'createdAt',
    order = 'desc',
    month,
    year,
  } = req.query;

  const filter = { userId: req.user._id };

  if (search && typeof search === 'string' && search.trim()) {
    const safePattern = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: safePattern }, { description: safePattern }];
  }

  if (priority && priority !== 'All') {
    filter.priority = priority;
  }

  if (status && status !== 'All') {
    filter.status = status;
  }

  if (kanbanColumn && kanbanColumn !== 'All') {
    filter.kanbanColumn = kanbanColumn;
  }

  if (category && category !== 'All') {
    filter.category = category;
  }

  if (month && year) {
    const m = Number(month);
    const y = Number(year);
    if (!Number.isNaN(m) && !Number.isNaN(y) && m >= 1 && m <= 12) {
      const start = new Date(y, m - 1, 1);
      const end = new Date(y, m, 0, 23, 59, 59, 999);
      filter.dueDate = { $gte: start, $lte: end };
    }
  }

  const direction = order === 'asc' ? 1 : -1;
  let tasks = await Task.find(filter).sort({ createdAt: -1 }).lean();

  if (sortBy === 'dueDate') {
    tasks.sort((a, b) => {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return (new Date(a.dueDate) - new Date(b.dueDate)) * direction;
    });
  } else if (sortBy === 'priority') {
    tasks.sort(
      (a, b) => ((PRIORITY_WEIGHT[a.priority] || 0) - (PRIORITY_WEIGHT[b.priority] || 0)) * direction
    );
  } else {
    tasks.sort((a, b) => (new Date(a.createdAt) - new Date(b.createdAt)) * direction);
  }

  const categories = await Task.distinct('category', { userId: req.user._id });

  res.status(200).json({
    success: true,
    count: tasks.length,
    data: {
      tasks,
      categories: categories.filter(Boolean).sort(),
    },
  });
});

exports.createTask = asyncHandler(async (req, res) => {
  const {
    title,
    description = '',
    priority = 'Medium',
    status,
    kanbanColumn,
    category = 'General',
    dueDate = null,
  } = req.body;

  const conflictErrors = checkTaskFieldConflict(status, kanbanColumn);
  if (conflictErrors.length > 0) {
    throw new AppError(
      `Cannot combine status "${status}" and kanbanColumn "${kanbanColumn}" for task creation.`,
      400,
      conflictErrors
    );
  }

  const resolved = resolveStatusAndColumn({
    status: status || (kanbanColumn ? undefined : 'To Do'),
    kanbanColumn,
  });

  const finalStatus = resolved.status || 'To Do';
  const finalColumn = resolved.kanbanColumn || 'Backlog';

  const task = await Task.create({
    title,
    description,
    priority,
    status: finalStatus,
    kanbanColumn: finalColumn,
    category: category || 'General',
    dueDate: dueDate ? new Date(dueDate) : null,
    completedAt: finalStatus === 'Completed' ? new Date() : null,
    userId: req.user._id,
  });

  await logActivity({
    userId: req.user._id,
    taskId: task._id,
    action: 'created',
    description: `Created task "${task.title}" (${task.priority})`,
  });

  res.status(201).json({
    success: true,
    message: 'Task created successfully.',
    data: { task },
  });
});

exports.getTaskById = asyncHandler(async (req, res) => {
  const task = await findOwnedTask(req.params.id, req.user._id);

  res.status(200).json({
    success: true,
    data: { task },
  });
});

exports.updateTask = asyncHandler(async (req, res) => {
  const task = await findOwnedTask(req.params.id, req.user._id);
  const { title, description, priority, status, kanbanColumn, category, dueDate } = req.body;

  // Check for contradictory user-supplied status + kanbanColumn BEFORE
  // the conditional-undefined logic that may silently omit one field.
  const rawStatus = req.body.status;
  const rawKanbanColumn = req.body.kanbanColumn;
  if (rawStatus !== undefined && rawKanbanColumn !== undefined) {
    const conflictErrors = checkTaskFieldConflict(rawStatus, rawKanbanColumn);
    if (conflictErrors.length > 0) {
      throw new AppError(
        `Cannot combine status "${rawStatus}" and kanbanColumn "${rawKanbanColumn}" for task update.`,
        400,
        conflictErrors
      );
    }
  }

  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (priority !== undefined) task.priority = priority;
  if (category !== undefined) task.category = category || 'General';
  if (dueDate !== undefined) {
    task.dueDate = dueDate ? new Date(dueDate) : null;
  }

  if (status !== undefined || kanbanColumn !== undefined) {
    const resolved = resolveStatusAndColumn({
      status: status !== task.status ? status : undefined,
      kanbanColumn: kanbanColumn !== task.kanbanColumn ? kanbanColumn : undefined,
      currentColumn: task.kanbanColumn,
    });
    if (resolved.status) task.status = resolved.status;
    if (resolved.kanbanColumn) task.kanbanColumn = resolved.kanbanColumn;
  }

  if (task.status === 'Completed' && !task.completedAt) {
    task.completedAt = new Date();
  } else if (task.status !== 'Completed') {
    task.completedAt = null;
  }

  await task.save();

  await logActivity({
    userId: req.user._id,
    taskId: task._id,
    action: 'updated',
    description: `Updated task "${task.title}"`,
  });

  res.status(200).json({
    success: true,
    message: 'Task updated successfully.',
    data: { task },
  });
});

exports.updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await findOwnedTask(req.params.id, req.user._id);
  const { status, kanbanColumn } = req.body;

  const resolved = resolveStatusAndColumn({
    status,
    kanbanColumn,
    currentColumn: task.kanbanColumn,
  });

  const conflictErrors = checkTaskFieldConflict(resolved.status, resolved.kanbanColumn);
  if (conflictErrors.length > 0) {
    throw new AppError(
      `Cannot combine status "${resolved.status}" and kanbanColumn "${resolved.kanbanColumn}" for task status update.`,
      400,
      conflictErrors
    );
  }

  const previousStatus = task.status;
  const previousColumn = task.kanbanColumn;

  if (resolved.status) task.status = resolved.status;
  if (resolved.kanbanColumn) task.kanbanColumn = resolved.kanbanColumn;

  if (task.status === 'Completed' && !task.completedAt) {
    task.completedAt = new Date();
  } else if (task.status !== 'Completed') {
    task.completedAt = null;
  }

  await task.save();

  await logActivity({
    userId: req.user._id,
    taskId: task._id,
    action: 'status_changed',
    description: `Moved "${task.title}" from ${previousColumn} (${previousStatus}) to ${task.kanbanColumn} (${task.status})`,
  });

  res.status(200).json({
    success: true,
    message: 'Task status updated.',
    data: { task },
  });
});

exports.deleteTask = asyncHandler(async (req, res) => {
  const task = await findOwnedTask(req.params.id, req.user._id);
  const title = task.title;
  const taskId = task._id;

  await task.deleteOne();

  await logActivity({
    userId: req.user._id,
    taskId,
    action: 'deleted',
    description: `Deleted task "${title}"`,
  });

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully.',
    data: { id: taskId },
  });
});
