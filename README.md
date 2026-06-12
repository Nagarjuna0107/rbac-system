# RBAC System — Role-Based Access Control

A full-stack web application implementing Role-Based Access Control with three privilege tiers: Admin, Manager, and User.

## Tech Stack
- **Frontend:** React + Vite
- **Backend:** Node.js + Express
- **Database:** MySQL
- **Auth:** JWT (JSON Web Tokens) + bcrypt

## Features
- JWT-based authentication
- Three roles: Admin, Manager, User
- Principle of Least Privilege enforced at backend middleware
- Admin: full CRUD on users and resources + audit logs
- Manager: view users, create resources
- User: read-only access to resources
- Audit logging — every action is recorded

## Permission Matrix

| Action              | Admin | Manager | User |
|---------------------|-------|---------|------|
| View Resources      | ✅    | ✅      | ✅   |
| Create Resources    | ✅    | ✅      | ❌   |
| Delete Resources    | ✅    | ❌      | ❌   |
| View Users          | ✅    | ✅      | ❌   |
| Create Users        | ✅    | ❌      | ❌   |
| Delete Users        | ✅    | ❌      | ❌   |
| View Audit Logs     | ✅    | ❌      | ❌   |

## Setup Instructions

### Prerequisites
- Node.js v18+
- MySQL 8+

### 1. Database Setup
```bash
mysql -u root -p < backend/config/schema.sql
```

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env and set your MySQL password and a JWT secret
npm install
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 4. Open in browser
```
http://localhost:5173
```

## Default Login
| Email           | Password  | Role  |
|----------------|-----------|-------|
| admin@rbac.com | admin123  | Admin |

You can create Manager and User accounts from the Admin dashboard.

## Project Structure
```
rbac/
├── backend/
│   ├── config/         # DB connection + schema
│   ├── controllers/    # Auth, User, Resource, Audit logic
│   ├── middleware/      # JWT verification + role authorization
│   ├── routes/         # Express route definitions
│   └── server.js
└── frontend/
    └── src/
        ├── context/    # Auth context (global state)
        ├── pages/      # Login, Dashboard
        └── components/ # Navbar
```
