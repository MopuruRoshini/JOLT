const Activity = require('../models/Activity');

/**
 * Persists an audit trail entry for user actions without failing primary mutations if logging fails.
 */
async function logActivity({ userId, taskId = null, action, description }) {
  try {
    return await Activity.create({
      userId,
      taskId,
      action,
      description,
      timestamp: new Date(),
    });
  } catch (err) {
    if (process.env.NODE_ENV !== 'test') {
      console.error('Activity log error:', err.message);
    }
    return null;
  }
}

module.exports = { logActivity };
