const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, 'models', 'itsm.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to connect to database:', err);
    process.exit(1);
  }
});

console.log('Seeding database with sample data...');

db.serialize(() => {
  // Check if admin exists
  db.get("SELECT id FROM users WHERE username = 'admin'", (err, admin) => {
    if (!admin) {
      console.log('Creating admin user...');
      const hashedPassword = bcrypt.hashSync('admin123', 10);
      db.run(`INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)`,
        ['admin', 'admin@itsm.com', hashedPassword, 'admin']);
    }
  });

  // Create sample users
  const sampleUsers = [
    ['john', 'john@company.com', bcrypt.hashSync('password123', 10), 'agent'],
    ['jane', 'jane@company.com', bcrypt.hashSync('password123', 10), 'agent'],
    ['bob', 'bob@company.com', bcrypt.hashSync('password123', 10), 'user'],
    ['alice', 'alice@company.com', bcrypt.hashSync('password123', 10), 'user']
  ];

  db.get("SELECT COUNT(*) as count FROM users", [], (err, row) => {
    if (row.count <= 1) {
      console.log('Creating sample users...');
      sampleUsers.forEach(user => {
        db.run(`INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)`, user);
      });
    }
  });

  // Create sample incidents
  db.get("SELECT COUNT(*) as count FROM incidents", [], (err, row) => {
    if (row.count === 0) {
      console.log('Creating sample incidents...');
      const incidents = [
        ['Server down in Production', 'Main production server is not responding', 'Open', 'Critical', 2, 1],
        ['Cannot access email', 'Outlook not connecting to email server', 'In Progress', 'High', 1, 2],
        ['VPN connection issues', 'VPN drops frequently when connecting remotely', 'Open', 'Medium', 3, 3],
        ['Printer not working', 'Office printer on floor 3 not printing', 'Resolved', 'Low', 2, 4],
        ['Database slow performance', 'Queries taking longer than usual', 'Open', 'High', 1, 1],
        ['Mobile app crashes', 'iOS app crashes on startup', 'In Progress', 'Critical', 2, 2],
        ['Password reset not working', 'Self-service password reset fails', 'Resolved', 'Medium', 3, 3],
        ['Network latency', 'High latency in building A network', 'Open', 'Low', null, 4]
      ];
      incidents.forEach(inc => {
        db.run(`INSERT INTO incidents (title, description, status, priority, assigned_to, created_by) VALUES (?, ?, ?, ?, ?, ?)`, inc);
      });
    }
  });

  // Create sample problems
  db.get("SELECT COUNT(*) as count FROM problems", [], (err, row) => {
    if (row.count === 0) {
      console.log('Creating sample problems...');
      const problems = [
        ['Email server instability', 'Exchange server experiencing repeated failures', 'Open', 1],
        ['VPN infrastructure issues', 'VPN concentrator causing multiple user connection issues', 'In Progress', 2],
        ['Database performance degradation', 'SQL server performance issues affecting multiple applications', 'Open', 1]
      ];
      problems.forEach(prob => {
        db.run(`INSERT INTO problems (title, description, status, created_by) VALUES (?, ?, ?, ?)`, prob);
      });
    }
  });

  // Create sample change requests
  db.get("SELECT COUNT(*) as count FROM changes", [], (err, row) => {
    if (row.count === 0) {
      console.log('Creating sample changes...');
      const changes = [
        ['Upgrade database server', 'Upgrade SQL Server 2019 to 2022', 'pending', 'High', 'Medium', 'Plan to upgrade during maintenance window', 1, null],
        ['Deploy new firewall rules', 'Add rules for new web application', 'approved', 'Medium', 'Low', 'Standard firewall rule deployment', 2, 1],
        ['Migrate email to cloud', 'Migrate on-premise Exchange to Microsoft 365', 'pending', 'Critical', 'High', 'Phased migration plan over 3 months', 1, null],
        ['Network switch replacement', 'Replace aging network switches in building A', 'implemented', 'Medium', 'Medium', 'Replace during weekend maintenance', 3, 1]
      ];
      changes.forEach(chg => {
        db.run(`INSERT INTO changes (title, description, status, priority, risk_level, implementation_plan, created_by, approved_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, chg);
      });
    }
  });

  // Link some incidents to problems
  db.get("SELECT id FROM problems WHERE title LIKE '%Email%'", [], (err, problem) => {
    if (problem) {
      db.run("UPDATE incidents SET problem_id = ? WHERE title LIKE '%email%' OR title LIKE '%email%'", [problem.id]);
    }
  });

  setTimeout(() => {
    console.log('Database seeded successfully!');
    console.log('\nSample credentials:');
    console.log('  Admin: admin / admin123');
    console.log('  Agent: john / password123');
    console.log('  User:  bob / password123');
    db.close();
    process.exit(0);
  }, 2000);
});
