const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');
const { verifyToken, authorize } = require('../middleware/auth');

router.post('/login', login);
router.post('/register', verifyToken, authorize('Admin'), register); // Only Admin can create users

module.exports = router;
