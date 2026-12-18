const { body } = require('express-validator');

const updateProfileValidator = [
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Name cannot be empty')
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('roleTitle')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 80 })
    .withMessage('Role title cannot exceed 80 characters'),
  body('bio')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 280 })
    .withMessage('Bio cannot exceed 280 characters'),
];

const changePasswordValidator = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .notEmpty()
    .withMessage('New password is required')
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters long'),
];

module.exports = { updateProfileValidator, changePasswordValidator };
