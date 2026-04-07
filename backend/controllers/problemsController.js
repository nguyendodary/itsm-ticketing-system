const { db } = require('../models/db');

function getAllProblems(req, res) {
  const { status, search } = req.query;

  let query = `
    SELECT p.*, u.username as created_by_name,
      (SELECT COUNT(*) FROM incidents WHERE problem_id = p.id) as incident_count
    FROM problems p
    LEFT JOIN users u ON p.created_by = u.id
    WHERE 1=1
  `;
  const params = [];

  if (status) {
    query += ' AND p.status = ?';
    params.push(status);
  }

  if (search) {
    query += ' AND (p.title LIKE ? OR p.description LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  query += ' ORDER BY p.created_at DESC';

  db.all(query, params, (err, problems) => {
    if (err) {
      console.error('Error fetching problems:', err);
      return res.status(500).json({ error: 'Failed to fetch problems' });
    }
    res.json(problems);
  });
}

function getProblemById(req, res) {
  const { id } = req.params;

  db.get(`
    SELECT p.*, u.username as created_by_name
    FROM problems p
    LEFT JOIN users u ON p.created_by = u.id
    WHERE p.id = ?
  `, [id], (err, problem) => {
    if (err) {
      console.error('Error fetching problem:', err);
      return res.status(500).json({ error: 'Failed to fetch problem' });
    }
    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' });
    }

    db.all(`
      SELECT i.id, i.title, i.status, i.priority, u.username as assigned_to_name
      FROM incidents i
      LEFT JOIN users u ON i.assigned_to = u.id
      WHERE i.problem_id = ?
    `, [id], (err, incidents) => {
      res.json({ ...problem, incidents });
    });
  });
}

function createProblem(req, res) {
  const { title, description, status = 'Open' } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  db.run(`INSERT INTO problems (title, description, status, created_by) VALUES (?, ?, ?, ?)`,
    [title, description || '', status, req.user.id],
    function(err) {
      if (err) {
        console.error('Error creating problem:', err);
        return res.status(500).json({ error: 'Failed to create problem' });
      }

      db.get(`
        SELECT p.*, u.username as created_by_name
        FROM problems p
        LEFT JOIN users u ON p.created_by = u.id
        WHERE p.id = ?
      `, [this.lastID], (err, problem) => {
        res.status(201).json({ message: 'Problem created successfully', problem });
      });
    }
  );
}

function updateProblem(req, res) {
  const { id } = req.params;
  const { title, description, status } = req.body;

  db.get('SELECT * FROM problems WHERE id = ?', [id], (err, existingProblem) => {
    if (!existingProblem) {
      return res.status(404).json({ error: 'Problem not found' });
    }

    db.run(`
      UPDATE problems 
      SET title = ?, description = ?, status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [
      title || existingProblem.title,
      description || existingProblem.description,
      status || existingProblem.status,
      id
    ], (err) => {
      if (err) {
        console.error('Error updating problem:', err);
        return res.status(500).json({ error: 'Failed to update problem' });
      }

      db.get(`
        SELECT p.*, u.username as created_by_name
        FROM problems p
        LEFT JOIN users u ON p.created_by = u.id
        WHERE p.id = ?
      `, [id], (err, problem) => {
        res.json({ message: 'Problem updated successfully', problem });
      });
    });
  });
}

function deleteProblem(req, res) {
  const { id } = req.params;

  db.run('UPDATE incidents SET problem_id = NULL WHERE problem_id = ?', [id], (err) => {
    if (err) {
      console.error('Error unlinking incidents:', err);
    }

    db.run('DELETE FROM problems WHERE id = ?', [id], function(err) {
      if (err) {
        console.error('Error deleting problem:', err);
        return res.status(500).json({ error: 'Failed to delete problem' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Problem not found' });
      }
      res.json({ message: 'Problem deleted successfully' });
    });
  });
}

module.exports = { getAllProblems, getProblemById, createProblem, updateProblem, deleteProblem };
