const express = require('express');
const taskController = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const {
  validateObjectId,
  createTaskValidator,
  updateTaskValidator,
  updateStatusValidator,
} = require('../validators/taskValidator');

const router = express.Router();

router.use(protect);

router.get('/', taskController.getTasks);
router.post('/', createTaskValidator, validateRequest, taskController.createTask);
router.get('/:id', validateObjectId, validateRequest, taskController.getTaskById);
router.put('/:id', updateTaskValidator, validateRequest, taskController.updateTask);
router.delete('/:id', validateObjectId, validateRequest, taskController.deleteTask);
router.patch('/:id/status', updateStatusValidator, validateRequest, taskController.updateTaskStatus);

module.exports = router;
