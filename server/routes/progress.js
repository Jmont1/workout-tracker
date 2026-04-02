const express = require('express');
const router = express.Router();
const { getExerciseProgress, getVolumeProgress, getWeeklyFrequency } = require('../controllers/progressController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/exercise/:exerciseId', getExerciseProgress);
router.get('/volume', getVolumeProgress);
router.get('/weekly', getWeeklyFrequency);

module.exports = router;
