# Grand Stay — Hotel Management System

A complete Hotel Management System built for a DBMS + Software Engineering college project.

- **Frontend:** React.js, React Router, Bootstrap, plain CSS, Fetch API
- **Backend:** Node.js, Express.js, mysql2, bcryptjs
- **Database:** MySQL (`hotel_management`)

## Features

- Admin login with bcrypt password hashing and protected API routes
- Dashboard with live statistics and recent bookings
- Room CRUD with search, type filter and status filter
- Customer CRUD with search
- Reservation CRUD with automatic amount calculation and double-booking prevention
- Check-in / check-out with automatic room status updates
- Payments with part payments, pending balance tracking and printable receipts
- Staff CRUD
- Responsive, clean UI with a white / beige / muted-gold / navy theme

## Folder Structure

```
hotel-management-system/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/auth.js
│   ├── routes/
│   ├── .env
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/index.html
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/api.js
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   └── package.json
├── database/hotel.sql
├── scripts/dev.js
├── package.json
└── documentation/
    ├── SDLC_Documentation.md
    ├── Test_Cases.md
    └── screenshots/
```

## Prerequisites

- Node.js 18+ (tested with Node 26)
- npm
- MySQL 8+ (tested with Homebrew MySQL)

## Quick Start (one command)

Create the database once (see below), then from the project root run:

```bash
npm run dev
```

This single command:

1. starts MySQL if it is not already running (macOS / Homebrew),
2. installs backend and frontend dependencies if `node_modules` is missing,
3. starts the Express API on port 5000,
4. starts the React app on port 3000.

Open http://localhost:3000 and log in with `admin` / `admin123`.
Press `Ctrl+C` to stop the backend and frontend (MySQL keeps running).

## First-time database setup

```bash
cd hotel-management-system
npm run db:setup
```

`db:setup` runs `mysql -u root -p < database/hotel.sql`, so MySQL asks for your root password.
This creates the `hotel_management` database, all six tables and sample data.

The backend connects with a dedicated MySQL user:

```sql
CREATE USER IF NOT EXISTS 'hotel_app'@'localhost' IDENTIFIED BY 'hotel123';
GRANT SELECT, INSERT, UPDATE, DELETE ON hotel_management.* TO 'hotel_app'@'localhost';
FLUSH PRIVILEGES;
```

Run the SQL above once as root if the user does not exist. If you prefer to use your own
root account, edit `backend/.env`.

## Manual backend start (optional)

```bash
cd backend
npm install
npm start
```

- API: http://localhost:5000
- Health check: http://localhost:5000/api/health

## Manual frontend start (optional)

Open a second terminal:

```bash
cd frontend
npm install
npm start
```

Open http://localhost:3000 and log in.

**Default admin login**

```
Username: admin
Password: admin123
```

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/login` | Admin login |
| POST | `/api/auth/logout` | Admin logout |
| GET | `/api/dashboard/stats` | Dashboard statistics |
| GET/POST | `/api/rooms` | List / add rooms |
| GET/PUT/DELETE | `/api/rooms/:id` | Read / update / delete room |
| GET/POST | `/api/customers` | List / add customers |
| GET/PUT/DELETE | `/api/customers/:id` | Read / update / delete customer |
| GET/POST | `/api/reservations` | List / create reservations |
| GET/PUT/DELETE | `/api/reservations/:id` | Read / update / cancel reservation |
| PUT | `/api/reservations/:id/checkin` | Check in |
| PUT | `/api/reservations/:id/checkout` | Check out |
| GET/POST | `/api/payments` | List / add payments |
| GET | `/api/payments/summary` | Paid and pending per reservation |
| DELETE | `/api/payments/:id` | Delete a payment |
| GET/POST | `/api/staff` | List / add staff |
| GET/PUT/DELETE | `/api/staff/:id` | Read / update / delete staff |

All endpoints except `/api/auth/login` require the header:

```
Authorization: Bearer <token>
```

## Troubleshooting

- **MySQL not running:** `npm run dev` starts it automatically on macOS; or run
  `brew services restart mysql`.
- **Port 3000 or 5000 already in use:** stop the old process with
  `lsof -ti:3000 | xargs kill` (or `5000`), then run `npm run dev` again.
- **Logged out after restarting backend:** login tokens are kept in memory, so restarting
  the backend invalidates them. Log in again.
- **Cannot delete a room or customer:** rooms and customers with reservation history are
  protected by foreign keys on purpose. Create a new record to test delete, or keep the
  history for audit purposes.
- **Reset the database:** run `npm run db:setup`.

## Documentation

- `documentation/SDLC_Documentation.md` — full project report
- `documentation/Test_Cases.md` — manual test case table
- `documentation/screenshots/` — GUI screenshots
# grandstay
