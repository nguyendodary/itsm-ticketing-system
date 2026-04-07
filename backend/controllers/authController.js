const bcrypt = require('bcryptjs');
const { db } = require('../models/db');
const { generateToken } = require('../middleware/auth');

function register(req, res) {
  const { username, email, password, role = 'user' } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Username, email and password are required' });
  }

  db.get('SELECT id FROM users WHERE username = ? OR email = ?', [username, email], (err, row) => {
    if (row) {
      return res.status(400).json({ error: 'Username or email already exists' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const validRoles = ['admin', 'agent', 'user'];
    const userRole = validRoles.includes(role) ? role : 'user';

    db.run(`INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)`,
      [username, email, hashedPassword, userRole],
      function(err) {
        if (err) {
          console.error('Registration error:', err);
          return res.status(500).json({ error: 'Failed to register user' });
        }

        db.get('SELECT id, username, email, role FROM users WHERE id = ?', [this.lastID], (err, user) => {
          if (err || !user) {
            return res.status(500).json({ error: 'Failed to retrieve user' });
          }
          const token = generateToken(user);
          res.status(201).json({ message: 'User registered successfully', user, token });
        });
      }
    );
  });
}

function login(req, res) {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPassword = bcrypt.compareSync(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken(user);
    const { password: _, ...userWithoutPassword } = user;

    res.json({ message: 'Login successful', user: userWithoutPassword, token });
  });
}

function getProfile(req, res) {
  db.get('SELECT id, username, email, role, created_at FROM users WHERE id = ?', [req.user.id], (err, user) => {
    if (err || !user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  });
}

module.exports = { register, login, getProfile };
