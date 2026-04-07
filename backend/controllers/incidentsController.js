const { db } = require('../models/db');

function createNotification(userId, message, type = 'info') {
  db.run(`INSERT INTO notifications (user_id, message, type) VALUES (?, ?, ?)`,
    [userId, message, type], (err) => {
      if (err) console.error('Failed to create notification:', err);
    });
}

function getAllIncidents(req, res) {
  const { status, priority, search, assigned_to } = req.query;

  let query = `
    SELECT i.*, 
      u.username as assigned_to_name,
      c.username as created_by_name
    FROM incidents i
    LEFT JOIN users u ON i.assigned_to = u.id
    LEFT JOIN users c ON i.created_by = c.id
    WHERE 1=1
  `;
  const params = [];

  if (status) {
    query += ' AND i.status = ?';
    params.push(status);
  }

  if (priority) {
    query += ' AND i.priority = ?';
    params.push(priority);
  }

  if (assigned_to) {
    query += ' AND i.assigned_to = ?';
    params.push(assigned_to);
  }

  if (search) {
    query += ' AND (i.title LIKE ? OR i.description LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  query += ' ORDER BY i.created_at DESC';

  db.all(query, params, (err, incidents) => {
    if (err) {
      console.error('Error fetching incidents:', err);
      return res.status(500).json({ error: 'Failed to fetch incidents' });
    }
    res.json(incidents);
  });
}

function getIncidentById(req, res) {
  const { id } = req.params;

  db.get(`
    SELECT i.*, 
      u.username as assigned_to_name,
      c.username as created_by_name,
      p.title as problem_title
    FROM incidents i
    LEFT JOIN users u ON i.assigned_to = u.id
    LEFT JOIN users c ON i.created_by = c.id
    LEFT JOIN problems p ON i.problem_id = p.id
    WHERE i.id = ?
  `, [id], (err, incident) => {
    if (err) {
      console.error('Error fetching incident:', err);
      return res.status(500).json({ error: 'Failed to fetch incident' });
    }
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }
    res.json(incident);
  });
}

function createIncident(req, res) {
  const { title, description, priority = 'Low', assigned_to, problem_id } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  db.run(`INSERT INTO incidents (title, description, status, priority, assigned_to, created_by, problem_id)
    VALUES (?, ?, 'Open', ?, ?, ?, ?)`,
    [title, description || '', priority, assigned_to || null, req.user.id, problem_id || null],
    function(err) {
      if (err) {
        console.error('Error creating incident:', err);
        return res.status(500).json({ error: 'Failed to create incident' });
      }

      db.get(`
        SELECT i.*, u.username as assigned_to_name, c.username as created_by_name
        FROM incidents i
        LEFT JOIN users u ON i.assigned_to = u.id
        LEFT JOIN users c ON i.created_by = c.id
        WHERE i.id = ?
      `, [this.lastID], (err, incident) => {
        if (assigned_to) {
          createNotification(assigned_to, `You have been assigned to incident: ${title}`, 'assignment');
        }
        res.status(201).json({ message: 'Incident created successfully', incident });
      });
    }
  );
}

function updateIncident(req, res) {
  const { id } = req.params;
  const { title, description, status, priority, assigned_to, problem_id } = req.body;

  db.get('SELECT * FROM incidents WHERE id = ?', [id], (err, existingIncident) => {
    if (!existingIncident) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    let resolved_at = existingIncident.resolved_at;
    if (status === 'Resolved' && existingIncident.status !== 'Resolved') {
      resolved_at = new Date().toISOString();
    }

    if (assigned_to && assigned_to !== existingIncident.assigned_to) {
      createNotification(assigned_to, `You have been assigned to incident: ${existingIncident.title}`, 'assignment');
    }

    db.run(`
      UPDATE incidents 
      SET title = ?, description = ?, status = ?, priority = ?, 
          assigned_to = ?, problem_id = ?, resolved_at = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [
      title || existingIncident.title,
      description || existingIncident.description,
      status || existingIncident.status,
      priority || existingIncident.priority,
      assigned_to !== undefined ? assigned_to : existingIncident.assigned_to,
      problem_id !== undefined ? problem_id : existingIncident.problem_id,
      resolved_at,
      id
    ], (err) => {
      if (err) {
        console.error('Error updating incident:', err);
        return res.status(500).json({ error: 'Failed to update incident' });
      }

      db.get(`
        SELECT i.*, u.username as assigned_to_name, c.username as created_by_name
        FROM incidents i
        LEFT JOIN users u ON i.assigned_to = u.id
        LEFT JOIN users c ON i.created_by = c.id
        WHERE i.id = ?
      `, [id], (err, incident) => {
        res.json({ message: 'Incident updated successfully', incident });
      });
    });
  });
}

function deleteIncident(req, res) {
  const { id } = req.params;

  db.run('DELETE FROM incidents WHERE id = ?', [id], function(err) {
    if (err) {
      console.error('Error deleting incident:', err);
      return res.status(500).json({ error: 'Failed to delete incident' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Incident not found' });
    }
    res.json({ message: 'Incident deleted successfully' });
  });
}

function getStats(req, res) {
  db.get("SELECT COUNT(*) as count FROM incidents", [], (err, totalRow) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch stats' });
    db.get("SELECT COUNT(*) as count FROM incidents WHERE status = 'Open'", [], (err, openRow) => {
      if (err) return res.status(500).json({ error: 'Failed to fetch stats' });
      db.get("SELECT COUNT(*) as count FROM incidents WHERE status = 'In Progress'", [], (err, inProgressRow) => {
        if (err) return res.status(500).json({ error: 'Failed to fetch stats' });
        db.get("SELECT COUNT(*) as count FROM incidents WHERE status = 'Resolved'", [], (err, resolvedRow) => {
          if (err) return res.status(500).json({ error: 'Failed to fetch stats' });
          db.get("SELECT COUNT(*) as count FROM incidents WHERE status = 'Closed'", [], (err, closedRow) => {
            if (err) return res.status(500).json({ error: 'Failed to fetch stats' });
            db.all(`SELECT priority, COUNT(*) as count FROM incidents GROUP BY priority`, [], (err, byPriority) => {
              if (err) return res.status(500).json({ error: 'Failed to fetch stats' });
              db.all(`
                SELECT i.*, u.username as assigned_to_name
                FROM incidents i
                LEFT JOIN users u ON i.assigned_to = u.id
                ORDER BY i.created_at DESC
                LIMIT 5
              `, [], (err, recentIncidents) => {
                if (err) return res.status(500).json({ error: 'Failed to fetch stats' });
                res.json({
                  total: totalRow.count,
                  open: openRow.count,
                  inProgress: inProgressRow.count,
                  resolved: resolvedRow.count,
                  closed: closedRow.count,
                  byPriority,
                  recentIncidents
                });
              });
            });
          });
        });
      });
    });
  });
}

module.exports = { getAllIncidents, getIncidentById, createIncident, updateIncident, deleteIncident, getStats };
