const { db } = require('../models/db');

function createNotification(userId, message, type = 'info') {
  db.run(`INSERT INTO notifications (user_id, message, type) VALUES (?, ?, ?)`,
    [userId, message, type], (err) => {
      if (err) console.error('Failed to create notification:', err);
    });
}

function getAllChanges(req, res) {
  const { status, priority, search } = req.query;

  let query = `
    SELECT c.*, 
      u.username as created_by_name,
      a.username as approved_by_name
    FROM changes c
    LEFT JOIN users u ON c.created_by = u.id
    LEFT JOIN users a ON c.approved_by = a.id
    WHERE 1=1
  `;
  const params = [];

  if (status) {
    query += ' AND c.status = ?';
    params.push(status);
  }

  if (priority) {
    query += ' AND c.priority = ?';
    params.push(priority);
  }

  if (search) {
    query += ' AND (c.title LIKE ? OR c.description LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  query += ' ORDER BY c.created_at DESC';

  db.all(query, params, (err, changes) => {
    if (err) {
      console.error('Error fetching changes:', err);
      return res.status(500).json({ error: 'Failed to fetch change requests' });
    }
    res.json(changes);
  });
}

function getChangeById(req, res) {
  const { id } = req.params;

  db.get(`
    SELECT c.*, 
      u.username as created_by_name,
      a.username as approved_by_name
    FROM changes c
    LEFT JOIN users u ON c.created_by = u.id
    LEFT JOIN users a ON c.approved_by = a.id
    WHERE c.id = ?
  `, [id], (err, change) => {
    if (err) {
      console.error('Error fetching change:', err);
      return res.status(500).json({ error: 'Failed to fetch change request' });
    }
    if (!change) {
      return res.status(404).json({ error: 'Change request not found' });
    }
    res.json(change);
  });
}

function createChange(req, res) {
  const { title, description, priority = 'Medium', risk_level, implementation_plan } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  db.run(`
    INSERT INTO changes (title, description, status, priority, risk_level, implementation_plan, created_by)
    VALUES (?, ?, 'pending', ?, ?, ?, ?)
  `, [title, description || '', priority, risk_level || '', implementation_plan || '', req.user.id],
    function(err) {
      if (err) {
        console.error('Error creating change:', err);
        return res.status(500).json({ error: 'Failed to create change request' });
      }

      db.get(`
        SELECT c.*, u.username as created_by_name
        FROM changes c
        LEFT JOIN users u ON c.created_by = u.id
        WHERE c.id = ?
      `, [this.lastID], (err, change) => {
        res.status(201).json({ message: 'Change request created successfully', change });
      });
    }
  );
}

function updateChange(req, res) {
  const { id } = req.params;
  const { title, description, status, priority, risk_level, implementation_plan } = req.body;

  db.get('SELECT * FROM changes WHERE id = ?', [id], (err, existingChange) => {
    if (!existingChange) {
      return res.status(404).json({ error: 'Change request not found' });
    }

    let approved_by = existingChange.approved_by;
    let newStatus = status || existingChange.status;

    if (status === 'approved' && existingChange.status !== 'approved') {
      approved_by = req.user.id;
    }

    db.run(`
      UPDATE changes 
      SET title = ?, description = ?, status = ?, priority = ?, 
          risk_level = ?, implementation_plan = ?, approved_by = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [
      title || existingChange.title,
      description || existingChange.description,
      newStatus,
      priority || existingChange.priority,
      risk_level || existingChange.risk_level,
      implementation_plan || existingChange.implementation_plan,
      approved_by,
      id
    ], (err) => {
      if (err) {
        console.error('Error updating change:', err);
        return res.status(500).json({ error: 'Failed to update change request' });
      }

      db.get(`
        SELECT c.*, u.username as created_by_name, a.username as approved_by_name
        FROM changes c
        LEFT JOIN users u ON c.created_by = u.id
        LEFT JOIN users a ON c.approved_by = a.id
        WHERE c.id = ?
      `, [id], (err, change) => {
        res.json({ message: 'Change request updated successfully', change });
      });
    });
  });
}

function approveChange(req, res) {
  const { id } = req.params;

  db.get('SELECT * FROM changes WHERE id = ?', [id], (err, existingChange) => {
    if (!existingChange) {
      return res.status(404).json({ error: 'Change request not found' });
    }

    if (existingChange.status !== 'pending') {
      return res.status(400).json({ error: 'Can only approve pending change requests' });
    }

    db.run(`
      UPDATE changes 
      SET status = 'approved', approved_by = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [req.user.id, id], (err) => {
      if (err) {
        console.error('Error approving change:', err);
        return res.status(500).json({ error: 'Failed to approve change request' });
      }

      db.get(`
        SELECT c.*, u.username as created_by_name, a.username as approved_by_name
        FROM changes c
        LEFT JOIN users u ON c.created_by = u.id
        LEFT JOIN users a ON c.approved_by = a.id
        WHERE c.id = ?
      `, [id], (err, change) => {
        createNotification(existingChange.created_by, `Your change request "${existingChange.title}" has been approved`, 'approval');
        res.json({ message: 'Change request approved successfully', change });
      });
    });
  });
}

function deleteChange(req, res) {
  const { id } = req.params;

  db.run('DELETE FROM changes WHERE id = ?', [id], function(err) {
    if (err) {
      console.error('Error deleting change:', err);
      return res.status(500).json({ error: 'Failed to delete change request' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Change request not found' });
    }
    res.json({ message: 'Change request deleted successfully' });
  });
}

module.exports = { getAllChanges, getChangeById, createChange, updateChange, approveChange, deleteChange };
