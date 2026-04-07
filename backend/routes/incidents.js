const express = require('express');
const router = express.Router();
const { 
  getAllIncidents, 
  getIncidentById, 
  createIncident, 
  updateIncident, 
  deleteIncident,
  getStats 
} = require('../controllers/incidentsController');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Get dashboard stats
router.get('/stats', authenticateToken, getStats);

// Get all incidents (with filters)
router.get('/', authenticateToken, getAllIncidents);

// Get incident by ID
router.get('/:id', authenticateToken, getIncidentById);

// Create incident
router.post('/', authenticateToken, createIncident);

// Update incident
router.put('/:id', authenticateToken, updateIncident);

// Delete incident
router.delete('/:id', authenticateToken, deleteIncident);

module.exports = router;
