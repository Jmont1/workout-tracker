const express = require('express');
const router = express.Router();
const {
  createWorkout,
  getWorkouts,
  getWorkout,
  deleteWorkout,
  getDashboardStats,
} = require('../controllers/workoutController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/stats/dashboard', getDashboardStats);
router.get('/', getWorkouts);
router.post('/', createWorkout);
router.get('/:id', getWorkout);
router.delete('/:id', deleteWorkout);

module.exports = router;
