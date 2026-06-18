# Store Rating Application

A full-stack web application that allows users to submit ratings (1-5) for registered stores. Built with **Express.js**, **MySQL**, and **React.js**.

## Features

### User Roles
- **System Administrator** — Manage users and stores, view dashboard statistics
- **Normal User** — Sign up, browse stores, submit and modify ratings
- **Store Owner** — View ratings submitted for their store and average rating

### Key Functionality
- JWT-based authentication with role-based access control
- Form validations (name, email, address, password)
- Sortable tables with filters on all listings
- Password update for all authenticated users

## Tech Stack

| Layer    | Technology        |
|----------|-------------------|
| Backend  | Express.js        |
| Database | MySQL             |
| Frontend | React.js (Vite)   |
| Auth     | JWT + bcrypt      |

## Prerequisites

- Node.js 18+
- MySQL 8.0+

## Setup Instructions

### 1. Database Setup

Create the database and tables (choose one method):

**Option A — using npm (recommended on Windows):**

```bash
cd backend
copy .env.example .env
# Edit .env with your MySQL password first, then:
npm run setup-db
```

**Option B — using MySQL CLI (PowerShell):**

```powershell
Get-Content backend\database\schema.sql | & "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p
```

**Option C — using MySQL Workbench:**
Open `backend/database/schema.sql` and run the script manually.

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your MySQL credentials:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=store_rating_db
JWT_SECRET=your_super_secret_jwt_key
```

Install dependencies and seed demo data:

```bash
npm install
npm run seed
npm run dev
```

The API runs at `http://localhost:5000`.

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:3000`.

## Demo Accounts

| Role        | Email                    | Password   |
|-------------|--------------------------|------------|
| Admin       | admin@storerating.com    | Admin@123  |
| Store Owner | owner@storerating.com    | Owner@123  |

Normal users can register via the Sign Up page.

## API Endpoints

### Authentication
| Method | Endpoint           | Description          |
|--------|--------------------|----------------------|
| POST   | /api/auth/signup   | Register normal user |
| POST   | /api/auth/login    | Login                |
| GET    | /api/auth/me       | Get current user     |
| PUT    | /api/auth/password | Update password      |

### Admin (requires ADMIN role)
| Method | Endpoint            | Description       |
|--------|---------------------|-------------------|
| GET    | /api/admin/dashboard| Dashboard stats   |
| GET    | /api/admin/users    | List users        |
| POST   | /api/admin/users    | Create user       |
| GET    | /api/admin/users/:id| User details      |
| GET    | /api/admin/stores   | List stores       |
| POST   | /api/admin/stores   | Create store      |

### Stores & Ratings
| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| GET    | /api/stores                 | List stores (all users)  |
| GET    | /api/stores/owner/dashboard | Store owner dashboard    |
| POST   | /api/ratings                | Submit rating            |
| PUT    | /api/ratings/:id            | Update rating            |

## Validation Rules

- **Name:** 20-60 characters
- **Address:** Max 400 characters
- **Password:** 8-16 characters, at least one uppercase letter and one special character
- **Email:** Standard email format
- **Rating:** 1-5

## Project Structure

```
storeRatingApp/
├── backend/
│   ├── database/schema.sql
│   └── src/
│       ├── config/        # Database connection
│       ├── middleware/     # Auth & validation
│       ├── routes/         # API routes
│       └── utils/          # Validation rules
├── frontend/
│   └── src/
│       ├── components/     # Reusable UI components
│       ├── context/        # Auth context
│       ├── pages/          # Page components
│       └── utils/          # API client & validation
└── README.md
```

## License

MIT
