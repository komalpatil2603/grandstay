const express = require('express');
const router = express.Router();
const { login, logout } = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');

router.post('/login', login);
router.post('/logout', requireAuth, logout);

module.exports = router;
