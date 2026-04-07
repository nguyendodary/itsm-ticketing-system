# ITSM Ticketing System

A lightweight IT Service Management (ITSM) system inspired by ServiceNow, built with React, Node.js, Express, SQLite, and Docker.

## Tech Stack

| Layer | Technology |
|-------|-------------|
| Frontend | React 18, Vite, React Router, Tailwind CSS |
| Backend | Node.js, Express |
| Database | SQLite (sqlite3) |
| Auth | JWT (jsonwebtoken) |
| Container | Docker, Docker Compose |

## Features

- **Authentication**: JWT-based login/register with role-based access control
- **User Management**: Create, edit, delete users (admin only)
- **Incident Management**: Full CRUD with filtering, search, and assignment
- **Problem Management**: Create problems and link incidents
- **Change Requests**: Approval workflow (pending → approved → implemented)
- **Dashboard**: Real-time statistics and recent activity

## Quick Start

### Using Docker Compose (Recommended)

```bash
# Build and run
docker-compose up --build

# Access at http://localhost:5000
```

### Local Development

```bash
# Install dependencies
cd backend && npm install
cd ../frontend && npm install

# Run backend (Terminal 1)
cd backend && npm start

# Run frontend (Terminal 2)
cd frontend && npm run dev
```

Access the frontend at http://localhost:3000

## Default Credentials

| Role | Username | Password |
|------|----------|----------|
| Admin | admin | admin123 |
| Agent | john | password123 |
| User | bob | password123 |

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get current user

### Users (Admin)
- `GET /api/users` - List all users
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Incidents
- `GET /api/incidents` - List incidents (?status=&priority=&search=)
- `POST /api/incidents` - Create incident
- `PUT /api/incidents/:id` - Update incident
- `DELETE /api/incidents/:id` - Delete incident
- `GET /api/incidents/stats` - Dashboard stats

### Problems
- `GET /api/problems` - List problems
- `POST /api/problems` - Create problem
- `PUT /api/problems/:id` - Update problem
- `DELETE /api/problems/:id` - Delete problem

### Changes
- `GET /api/changes` - List change requests
- `POST /api/changes` - Create change request
- `PUT /api/changes/:id` - Update change request
- `POST /api/changes/:id/approve` - Approve change
- `DELETE /api/changes/:id` - Delete change

## Project Structure

```
itsm-ticketing-system/
├── backend/
│   ├── controllers/     # Business logic
│   ├── middleware/      # Auth middleware
│   ├── models/          # Database setup
│   ├── routes/          # API routes
│   ├── seed.js          # Sample data
│   └── server.js        # Express app
├── frontend/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page views
│   │   └── services/    # API client
│   └── vite.config.js
├── Dockerfile           # Docker image
├── docker-compose.yml   # Docker Compose
└── README.md
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 5000 | Server port |
| JWT_SECRET | itsm-secret-key | JWT signing key |

## License

MIT
