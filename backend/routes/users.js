const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById, updateUser, deleteUser, getProfile } = require('../controllers/userController');
const { verifyToken, authorize } = require('../middleware/auth');

router.get('/profile', verifyToken, getProfile);                                      // All roles
router.get('/', verifyToken, authorize('Admin', 'Manager'), getAllUsers);              // Admin + Manager
router.get('/:id', verifyToken, authorize('Admin', 'Manager'), getUserById);          // Admin + Manager
router.put('/:id', verifyToken, authorize('Admin'), updateUser);                      // Admin only
router.delete('/:id', verifyToken, authorize('Admin'), deleteUser);                   // Admin only

module.exports = router;
