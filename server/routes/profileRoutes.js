const express = require('express');
const profileController = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const {
  updateProfileValidator,
  changePasswordValidator,
} = require('../validators/profileValidator');

const router = express.Router();

router.use(protect);

router.get('/', profileController.getProfile);
router.put('/', updateProfileValidator, validateRequest, profileController.updateProfile);
router.put(
  '/password',
  changePasswordValidator,
  validateRequest,
  profileController.changePassword
);

module.exports = router;
