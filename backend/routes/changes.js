const express = require('express');
const router = express.Router();
const { 
  getAllChanges, 
  getChangeById, 
  createChange, 
  updateChange, 
  approveChange,
  deleteChange 
} = require('../controllers/changesController');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Get all changes (with filters)
router.get('/', authenticateToken, getAllChanges);

// Get change by ID
router.get('/:id', authenticateToken, getChangeById);

// Create change
router.post('/', authenticateToken, createChange);

// Update change
router.put('/:id', authenticateToken, updateChange);

// Approve change (admin/agent only)
router.post('/:id/approve', authenticateToken, requireRole('admin', 'agent'), approveChange);

// Delete change
router.delete('/:id', authenticateToken, deleteChange);

module.exports = router;
