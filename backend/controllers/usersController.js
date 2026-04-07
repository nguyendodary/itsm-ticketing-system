const bcrypt = require('bcryptjs');
const { db } = require('../models/db');

function getAllUsers(req, res) {
  db.all(`SELECT id, username, email, role, created_at FROM users ORDER BY created_at DESC`, [], (err, users) => {
    if (err) {
      console.error('Error fetching users:', err);
      return res.status(500).json({ error: 'Failed to fetch users' });
    }
    res.json(users);
  });
}

function getUserById(req, res) {
  const { id } = req.params;
  db.get(`SELECT id, username, email, role, created_at FROM users WHERE id = ?`, [id], (err, user) => {
    if (err) {
      console.error('Error fetching user:', err);
      return res.status(500).json({ error: 'Failed to fetch user' });
    }
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  });
}

function createUser(req, res) {
  const { username, email, password, role = 'user' } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Username, email and password are required' });
  }

  db.get('SELECT id FROM users WHERE username = ? OR email = ?', [username, email], (err, existing) => {
    if (existing) {
      return res.status(400).json({ error: 'Username or email already exists' });
    }

    const validRoles = ['admin', 'agent', 'user'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);

    db.run(`INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)`,
      [username, email, hashedPassword, role],
      function(err) {
        if (err) {
          console.error('Error creating user:', err);
          return res.status(500).json({ error: 'Failed to create user' });
        }

        db.get(`SELECT id, username, email, role, created_at FROM users WHERE id = ?`, [this.lastID], (err, user) => {
          if (err || !user) {
            return res.status(500).json({ error: 'Failed to retrieve user' });
          }
          res.status(201).json({ message: 'User created successfully', user });
        });
      }
    );
  });
}

function updateUser(req, res) {
  const { id } = req.params;
  const { username, email, role } = req.body;

  db.get('SELECT * FROM users WHERE id = ?', [id], (err, existingUser) => {
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (username || email) {
      db.get(`SELECT id FROM users WHERE (username = ? OR email = ?) AND id != ?`,
        [username || existingUser.username, email || existingUser.email, id],
        (err, duplicate) => {
          if (duplicate) {
            return res.status(400).json({ error: 'Username or email already exists' });
          }
          updateUserData();
        }
      );
    } else {
      updateUserData();
    }

    function updateUserData() {
      const validRoles = ['admin', 'agent', 'user'];
      const newRole = role && validRoles.includes(role) ? role : existingUser.role;

      db.run(`UPDATE users SET username = ?, email = ?, role = ? WHERE id = ?`,
        [
          username || existingUser.username,
          email || existingUser.email,
          newRole,
          id
        ],
        function(err) {
          if (err) {
            console.error('Error updating user:', err);
            return res.status(500).json({ error: 'Failed to update user' });
          }

          db.get(`SELECT id, username, email, role, created_at FROM users WHERE id = ?`, [id], (err, user) => {
            if (err || !user) {
              return res.status(500).json({ error: 'Failed to retrieve user' });
            }
            res.json({ message: 'User updated successfully', user });
          });
        }
      );
    }
  });
}

function deleteUser(req, res) {
  const { id } = req.params;

  if (parseInt(id) === req.user.id) {
    return res.status(400).json({ error: 'Cannot delete your own account' });
  }

  db.run('DELETE FROM users WHERE id = ?', [id], function(err) {
    if (err) {
      console.error('Error deleting user:', err);
      return res.status(500).json({ error: 'Failed to delete user' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ message: 'User deleted successfully' });
  });
}

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser };
