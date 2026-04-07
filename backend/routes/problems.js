const express = require('express');
const router = express.Router();
const { 
  getAllProblems, 
  getProblemById, 
  createProblem, 
  updateProblem, 
  deleteProblem 
} = require('../controllers/problemsController');
const { authenticateToken } = require('../middleware/auth');

// Get all problems (with filters)
router.get('/', authenticateToken, getAllProblems);

// Get problem by ID
router.get('/:id', authenticateToken, getProblemById);

// Create problem
router.post('/', authenticateToken, createProblem);

// Update problem
router.put('/:id', authenticateToken, updateProblem);

// Delete problem
router.delete('/:id', authenticateToken, deleteProblem);

module.exports = router;
