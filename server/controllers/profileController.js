const User = require('../models/User');
const Task = require('../models/Task');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { logActivity } = require('../services/activityService');

exports.getProfile = asyncHandler(async (req, res) => {
  const [totalTasks, completedTasks] = await Promise.all([
    Task.countDocuments({ userId: req.user._id }),
    Task.countDocuments({ userId: req.user._id, status: 'Completed' }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      user: req.user,
      accountSummary: {
        totalTasks,
        completedTasks,
        memberSince: req.user.createdAt,
      },
    },
  });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, email, roleTitle, bio } = req.body;
  const user = await User.findById(req.user._id);

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  if (email && email.toLowerCase() !== user.email) {
    const emailTaken = await User.findOne({
      email: email.toLowerCase(),
      _id: { $ne: user._id },
    });
    if (emailTaken) {
      throw new AppError('This email address is already in use.', 409);
    }
    user.email = email.toLowerCase();
  }

  if (name !== undefined) user.name = name;
  if (roleTitle !== undefined) user.roleTitle = roleTitle;
  if (bio !== undefined) user.bio = bio;

  await user.save();

  await logActivity({
    userId: user._id,
    action: 'profile_updated',
    description: 'Updated account profile details',
  });

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user },
  });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new AppError('Current password is incorrect.', 401);
  }

  if (currentPassword === newPassword) {
    throw new AppError('New password must be different from your current password.', 400);
  }

  user.password = newPassword;
  await user.save();

  await logActivity({
    userId: user._id,
    action: 'profile_updated',
    description: 'Changed account password',
  });

  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
  });
});
