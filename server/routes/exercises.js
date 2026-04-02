const express = require('express');
const router = express.Router();
const { getExercises, getExercise, createExercise } = require('../controllers/exerciseController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', getExercises);
router.post('/', createExercise);
router.get('/:id', getExercise);

module.exports = router;
