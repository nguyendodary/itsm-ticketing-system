const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById, createUser, updateUser, deleteUser } = require('../controllers/usersController');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Get all users (admin only)
router.get('/', authenticateToken, requireRole('admin'), getAllUsers);

// Get user by ID
router.get('/:id', authenticateToken, getUserById);

// Create new user (admin only)
router.post('/', authenticateToken, requireRole('admin'), createUser);

// Update user
router.put('/:id', authenticateToken, updateUser);

// Delete user (admin only)
router.delete('/:id', authenticateToken, requireRole('admin'), deleteUser);

module.exports = router;
