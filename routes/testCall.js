const express = require('express');
const router = express.Router();
const testController = require('../controllers/testController');

// Map POST /api/test-call
router.post('/', testController.evaluateCall);

module.exports = router;
