const express = require('express');
const router = express.Router();
const { getPersonalRecords, getPersonalRecord } = require('../controllers/recordController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', getPersonalRecords);
router.get('/:exerciseId', getPersonalRecord);

module.exports = router;
