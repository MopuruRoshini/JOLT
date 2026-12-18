const { body, param } = require('express-validator');
const mongoose = require('mongoose');
const { PRIORITIES, STATUSES, KANBAN_COLUMNS } = require('../models/Task');

const validateObjectId = [
  param('id').custom((value) => {
    if (!mongoose.Types.ObjectId.isValid(value)) {
      throw new Error('Invalid task ID format');
    }
    return true;
  }),
];

const isValidOptionalDate = (value) => {
  if (value === null || value === undefined || value === '') return true;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error('Due date must be a valid ISO date');
  }
  return true;
};

const createTaskValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Task title is required')
    .isLength({ max: 160 })
    .withMessage('Task title cannot exceed 160 characters'),
  body('description')
    .optional({ nullable: true })
    .isString()
    .withMessage('Description must be text')
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('priority')
    .optional()
    .isIn(PRIORITIES)
    .withMessage(`Priority must be one of: ${PRIORITIES.join(', ')}`),
  body('status')
    .optional()
    .isIn(STATUSES)
    .withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
  body('kanbanColumn')
    .optional()
    .isIn(KANBAN_COLUMNS)
    .withMessage(`Kanban column must be one of: ${KANBAN_COLUMNS.join(', ')}`),
  body('category')
    .optional({ nullable: true })
    .trim()
    .isLength({ min: 1, max: 60 })
    .withMessage('Category must be between 1 and 60 characters'),
  body('dueDate').optional({ nullable: true }).custom(isValidOptionalDate),
];

const updateTaskValidator = [
  ...validateObjectId,
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Task title cannot be empty')
    .isLength({ max: 160 })
    .withMessage('Task title cannot exceed 160 characters'),
  body('description')
    .optional({ nullable: true })
    .isString()
    .withMessage('Description must be text')
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('priority')
    .optional()
    .isIn(PRIORITIES)
    .withMessage(`Priority must be one of: ${PRIORITIES.join(', ')}`),
  body('status')
    .optional()
    .isIn(STATUSES)
    .withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
  body('kanbanColumn')
    .optional()
    .isIn(KANBAN_COLUMNS)
    .withMessage(`Kanban column must be one of: ${KANBAN_COLUMNS.join(', ')}`),
  body('category')
    .optional({ nullable: true })
    .trim()
    .isLength({ min: 1, max: 60 })
    .withMessage('Category must be between 1 and 60 characters'),
  body('dueDate').optional({ nullable: true }).custom(isValidOptionalDate),
];

const updateStatusValidator = [
  ...validateObjectId,
  body().custom((value) => {
    if (!value?.status && !value?.kanbanColumn) {
      throw new Error('Either status or kanbanColumn is required');
    }
    return true;
  }),
  body('status')
    .optional()
    .isIn(STATUSES)
    .withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
  body('kanbanColumn')
    .optional()
    .isIn(KANBAN_COLUMNS)
    .withMessage(`Kanban column must be one of: ${KANBAN_COLUMNS.join(', ')}`),
];

module.exports = {
  validateObjectId,
  createTaskValidator,
  updateTaskValidator,
  updateStatusValidator,
};
