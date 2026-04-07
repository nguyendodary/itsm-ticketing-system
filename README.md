# ITSM Ticketing System

A lightweight IT Service Management (ITSM) system inspired by ServiceNow, built with React, Node.js/Express, SQLite, and Docker.

## Features

### 1. Authentication
- JWT-based authentication
- Role-based access control (admin, agent, user)
- Login/Register functionality

### 2. User Management
- Admin can create, edit, and delete users
- Assign roles to users (admin, agent, user)

### 3. Incident Management
- Create, read, update, delete incidents
- Fields: title, description, status, priority, assigned_to
- Filter by status/priority
- Search functionality
- Assign users to incidents
- Change incident status

### 4. Problem Management
- Create problems
- Link incidents to problems
- View linked incidents

### 5. Change Requests
- Create change requests
- Approval flow: pending → approved → implemented
- Agents and admins can approve changes

### 6. Workflow Automation
- New incidents automatically set to "Open" status
- Notifications logged when incidents are assigned
- Resolution timestamps stored when incidents are resolved

### 7. Dashboard
- Total incidents count
- Open vs closed statistics
- Incidents by priority
- Recent incidents list

## Quick Start with Docker

```bash
# Build and run with Docker
docker build -t itsm-system .
docker run -p 5000:5000 itsm-system
```

Access the application at http://localhost:5000

## Development

### Prerequisites
- Node.js 18+
- Docker (optional)

### Local Development Without Docker

1. **Install dependencies:**
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

2. **Run backend:**
```bash
cd backend
npm start
# Runs on http://localhost:5000
```

3. **Run frontend (new terminal):**
```bash
cd frontend
npm run dev
# Runs on http://localhost:3000
```

### Docker Development

```bash
# Build image
docker build -t itsm-system .

# Run container
docker run -p 5000:5000 itsm-system

# View logs
docker logs -f itsm-system
```

## Default Credentials

After first run, a default admin user is created:
- **Username:** admin
- **Password:** admin123

## Sample Data

The database is seeded with sample data on first run:
- 5 users (admin, agents, users)
- 8 incidents (various statuses/priorities)
- 3 problems
- 4 change requests

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile

### Users (Admin only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Incidents
- `GET /api/incidents` - Get all incidents (supports ?status=&priority=&search=)
- `GET /api/incidents/:id` - Get incident by ID
- `POST /api/incidents` - Create incident
- `PUT /api/incidents/:id` - Update incident
- `DELETE /api/incidents/:id` - Delete incident
- `GET /api/incidents/stats` - Get dashboard statistics

### Problems
- `GET /api/problems` - Get all problems
- `GET /api/problems/:id` - Get problem by ID (includes linked incidents)
- `POST /api/problems` - Create problem
- `PUT /api/problems/:id` - Update problem
- `DELETE /api/problems/:id` - Delete problem

### Changes
- `GET /api/changes` - Get all change requests
- `GET /api/changes/:id` - Get change by ID
- `POST /api/changes` - Create change request
- `PUT /api/changes/:id` - Update change request
- `POST /api/changes/:id/approve` - Approve change request
- `DELETE /api/changes/:id` - Delete change request

## Tech Stack

- **Frontend:** React (Vite), React Router, Tailwind CSS
- **Backend:** Node.js, Express
- **Database:** SQLite (sqlite3)
- **Authentication:** JWT (jsonwebtoken)
- **Container:** Docker

## Project Structure

```
itsm-ticketing-system/
├── backend/
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Auth middleware
│   ├── models/          # Database setup
│   ├── routes/          # API routes
│   ├── seed.js          # Database seeder
│   ├── server.js        # Express server
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/      # Page components
│   │   └── services/   # API client
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── Dockerfile           # Docker configuration
├── package.json         # Root scripts
└── README.md
```

## License

MIT
