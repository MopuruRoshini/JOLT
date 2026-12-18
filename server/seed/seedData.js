/**
 * DEVELOPMENT SEED SCRIPT (NOT USED IN PRODUCTION)
 * Populates a realistic sample workspace in MongoDB for local exploration and visual verification.
 * Usage: npm run seed
 */
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const Task = require('../models/Task');
const Activity = require('../models/Activity');

function daysFromNow(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  date.setHours(17, 0, 0, 0);
  return date;
}

async function seedDatabase() {
  await connectDB();

  const demoEmail = 'xxxxxx@gmail.com';
  let user = await User.findOne({ email: demoEmail });

  if (!user) {
    user = await User.create({
      name: 'Clara Lindqvist',
      email: demoEmail,
      password: 'JoltStudio2026!',
      roleTitle: 'Kinetic Systems Lead',
      bio: 'Transforming everyday execution into kinetic momentum inside JOLT.',
    });
    console.log(`Created development demo user: ${demoEmail} / JoltStudio2026!`);
  } else {
    await Task.deleteMany({ userId: user._id });
    await Activity.deleteMany({ userId: user._id });
    console.log(`Refreshed development seed data for: ${demoEmail}`);
  }

  const sampleTasks = [
    {
      title: 'Finalize Q4 architectural typography spec',
      description: 'Review serif display scales, monospace grid coordinates, and print-grade contrast ratios.',
      priority: 'Critical',
      status: 'In Progress',
      kanbanColumn: 'Review',
      category: 'Design Systems',
      dueDate: daysFromNow(1),
    },
    {
      title: 'Audit MongoDB compound indexing for analytics',
      description: 'Verify aggregation query latency across userId, status, and dueDate ranges.',
      priority: 'High',
      status: 'Completed',
      kanbanColumn: 'Completed',
      category: 'Engineering',
      dueDate: daysFromNow(-1),
      completedAt: daysFromNow(-1),
    },
    {
      title: 'Draft botanical illustration plates for masthead',
      description: 'Prepare minimalist ink-line vector motifs in warm parchment and deep forest palette.',
      priority: 'Medium',
      status: 'To Do',
      kanbanColumn: 'Backlog',
      category: 'Editorial',
      dueDate: daysFromNow(4),
    },
    {
      title: 'Refactor JWT refresh & session expiry notices',
      description: 'Ensure protected routes gracefully redirect with editorial toast feedback on 401.',
      priority: 'High',
      status: 'To Do',
      kanbanColumn: 'Backlog',
      category: 'Engineering',
      dueDate: daysFromNow(-2), // Intentionally overdue for realistic testing
    },
    {
      title: 'Prepare Frigga Cloud Labs technical walkthrough',
      description: 'Document Code0 assisted reviews, independent verification steps, and API test coverage.',
      priority: 'Critical',
      status: 'In Progress',
      kanbanColumn: 'In Progress',
      category: 'Operations',
      dueDate: daysFromNow(2),
    },
    {
      title: 'Curate weekly productivity benchmark dataset',
      description: 'Compile 14-day task velocity metrics and verify zero-state fallbacks.',
      priority: 'Low',
      status: 'Completed',
      kanbanColumn: 'Completed',
      category: 'Research',
      dueDate: daysFromNow(-3),
      completedAt: daysFromNow(-2),
    },
    {
      title: 'Calibrate Kanban drag-and-drop keyboard accessibility',
      description: 'Add fallback column move controls alongside native drag-and-drop interactions.',
      priority: 'Medium',
      status: 'In Progress',
      kanbanColumn: 'In Progress',
      category: 'Design Systems',
      dueDate: daysFromNow(5),
    },
    {
      title: 'Publish issue 04 release notes',
      description: 'Summarize sprint accomplishments and archive completed milestones.',
      priority: 'Low',
      status: 'Completed',
      kanbanColumn: 'Completed',
      category: 'Editorial',
      dueDate: daysFromNow(-4),
      completedAt: daysFromNow(0),
    },
  ];

  const createdTasks = await Task.insertMany(
    sampleTasks.map((t) => ({ ...t, userId: user._id }))
  );

  await Activity.insertMany([
    {
      userId: user._id,
      taskId: createdTasks[1]._id,
      action: 'status_changed',
      description: `Moved "${createdTasks[1].title}" to Completed`,
      timestamp: daysFromNow(-1),
    },
    {
      userId: user._id,
      taskId: createdTasks[4]._id,
      action: 'created',
      description: `Created task "${createdTasks[4].title}" (Critical)`,
      timestamp: daysFromNow(-1),
    },
    {
      userId: user._id,
      taskId: createdTasks[0]._id,
      action: 'status_changed',
      description: `Moved "${createdTasks[0].title}" to Review (In Progress)`,
      timestamp: new Date(),
    },
    {
      userId: user._id,
      taskId: createdTasks[7]._id,
      action: 'status_changed',
      description: `Completed "${createdTasks[7].title}"`,
      timestamp: new Date(),
    },
  ]);

  console.log(`Seeded ${createdTasks.length} tasks and 4 activity records.`);
  await disconnectDB();
}

seedDatabase().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
