# HRMS — Human Resource Management System

A React + Express + MySQL HRMS starter built around the compulsory assignment modules:
- Authentication and role-aware access (Admin/HR, Manager, Employee)
- Employee Management (CRUD, search, active/inactive status)
- Attendance (check-in, check-out, history)
- Leave Management (apply, view, approve/reject)

Department Management is intentionally excluded. Payroll, charts, notifications and other bonus modules are not included.

## Stack
- Frontend: React + Vite + React Router + Axios
- Backend: Node.js + **Express.js** + mysql2
- Database: MySQL
- Authentication: JWT + bcryptjs

> `backend/index.js` starts the application and `backend/app.js` configures Express. Express.js is the backend framework; it is not a file named `server.js`.

## Setup

### 1. MySQL
Install and start MySQL Server. Copy `backend/.env.example` to `backend/.env` and set your MySQL username/password. The backend automatically creates the `hrms_db` database and required tables. A temporary JWT secret is used for local learning; set a strong `JWT_SECRET` in `.env` before deployment.

### 2. Install dependencies
Open two terminals:

```bash
cd backend
npm install
```

```bash
cd frontend
npm install
```

### 3. Run
Terminal 1:
```bash
cd backend
npm run dev
```

Terminal 2:
```bash
cd frontend
npm run dev
```

Frontend: http://localhost:5173  
Backend: http://localhost:5000

## First account
Use the Register page to create the first account. The first registered account is assigned the `admin` role. Later registrations default to `employee`. To create a manager for a classroom demo, update the role in the MySQL `users` table using MySQL Workbench.

## API overview
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET|POST /api/employees`
- `GET|PUT|DELETE /api/employees/:id`
- `POST /api/attendance/checkin`
- `POST /api/attendance/checkout`
- `GET /api/attendance`
- `POST|GET /api/leaves`
- `PATCH /api/leaves/:id/status`

Protected endpoints require `Authorization: Bearer <token>`.

## Notes
- This is a starter implementation for learning and demonstration. Review and test role permissions, validation, and production security before deployment.
- Do not commit `.env` or real credentials.
