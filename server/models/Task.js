const mongoose = require('mongoose');

const PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];
const STATUSES = ['To Do', 'In Progress', 'Completed'];
const KANBAN_COLUMNS = ['Backlog', 'In Progress', 'Review', 'Completed'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [1, 'Task title cannot be empty'],
      maxlength: [160, 'Task title cannot exceed 160 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
      default: '',
    },
    priority: {
      type: String,
      enum: {
        values: PRIORITIES,
        message: 'Priority must be Critical, High, Medium, or Low',
      },
      default: 'Medium',
    },
    status: {
      type: String,
      enum: {
        values: STATUSES,
        message: 'Status must be To Do, In Progress, or Completed',
      },
      default: 'To Do',
    },
    kanbanColumn: {
      type: String,
      enum: {
        values: KANBAN_COLUMNS,
        message: 'Kanban column must be Backlog, In Progress, Review, or Completed',
      },
      default: 'Backlog',
    },
    category: {
      type: String,
      trim: true,
      maxlength: [60, 'Category cannot exceed 60 characters'],
      default: 'General',
    },
    dueDate: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

taskSchema.index({ userId: 1, status: 1, dueDate: 1 });
taskSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Task', taskSchema);
module.exports.PRIORITIES = PRIORITIES;
module.exports.STATUSES = STATUSES;
module.exports.KANBAN_COLUMNS = KANBAN_COLUMNS;
