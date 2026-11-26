# Hotel Management System

### Software Development Life Cycle (SDLC) Documentation

| Field | Details |
|---|---|
| **Project Title** | Grand Stay — Hotel Management System |
| **Subject** | DBMS and Software Engineering |
| **Frontend** | React.js, React Router, Bootstrap, CSS |
| **Backend** | Node.js, Express.js, mysql2 |
| **Database** | MySQL (`hotel_management`) |
| **Submitted by** | ______________________________ |
| **Academic Year** | 2026–27 |

---

## 1. Project Title

**Grand Stay — Hotel Management System**

A web-based application that allows a hotel administrator to manage rooms, customers,
reservations, check-in/check-out, payments and staff from a single dashboard, with all data
stored in a MySQL relational database.

---

## 2. Abstract

Hotels handle a large amount of information every day: room availability, guest details,
bookings, payments and employee records. When this information is kept in registers or
spreadsheets, it becomes difficult to search, update and audit. This project presents a
complete Hotel Management System built with React.js, Node.js, Express.js and MySQL.

The system provides a secure admin login, a live dashboard, full CRUD operations for rooms,
customers and staff, a reservation module that calculates the booking amount automatically and
prevents overlapping bookings for the same room, check-in and check-out workflows that update
room availability, and a payment module that tracks total, paid and pending amounts and prints
receipts. The application follows a three-tier architecture: a React frontend, an Express REST
API, and a normalized MySQL database. Foreign keys, unique constraints and check constraints
protect data integrity. The project was developed and tested module by module, and all 32
manual test cases passed.

---

## 3. Introduction

A Hotel Management System is a software application used to organize the day-to-day operations
of a hotel. It replaces manual registers with a structured database and an easy-to-use
interface. The administrator can see how many rooms are available, who is currently staying,
which bookings are confirmed, how much money has been collected and how much is pending.

This project is intentionally implemented with beginner-friendly JavaScript. The frontend uses
simple functional components and the `useState` / `useEffect` hooks. The backend uses simple
Express routes and controller functions. SQL queries are written with `mysql2` using
parameterized statements. No TypeScript, Redux, MongoDB or other advanced frameworks are used.

---

## 4. Problem Statement

Manual hotel management creates several problems:

1. **Double bookings** — the same room can be assigned to two guests for overlapping dates.
2. **Slow searching** — finding a guest, room or payment in a register takes time.
3. **Inconsistent data** — the same customer may be entered multiple times with different details.
4. **Weak reporting** — calculating revenue, occupancy and pending payments manually is error-prone.
5. **No access control** — anyone can view or change records.
6. **Lost history** — paper records can be misplaced, and there is no reliable audit trail.

The Hotel Management System solves these problems with a relational database, validation rules,
authentication, and a dashboard that calculates statistics directly from MySQL.

---

## 5. Objectives

- Provide secure admin authentication with hashed passwords.
- Store all hotel data in a normalized MySQL database.
- Allow the admin to add, view, edit, delete and search rooms and customers.
- Create reservations with automatic amount calculation.
- Prevent double booking of the same room for overlapping dates.
- Support check-in and check-out while keeping room status correct.
- Record payments (Cash, Card, UPI) and show total, paid and pending amounts.
- Generate printable payment receipts.
- Manage staff records.
- Present live statistics on a professional dashboard.
- Follow a clean three-tier architecture that is easy to understand and maintain.

---

## 6. Scope of the Project

### In Scope

- Single-admin login and protected dashboard.
- Room, customer, reservation, payment and staff management (full CRUD).
- Search and filtering on rooms, customers, reservations, payments and staff.
- Automatic booking amount calculation based on room price and number of nights.
- Overlap detection for reservations.
- Check-in / check-out and room status updates.
- Partial payments and pending balance calculation.
- Printable receipts.
- Dashboard statistics from live SQL data.
- Responsive UI for desktop and mobile.

### Out of Scope (Future Scope)

- Multiple admin roles and permissions.
- Real online payment gateway integration.
- Customer self-service booking portal.
- Email / SMS notifications.
- Housekeeping and maintenance scheduling.
- Invoice PDF export and Excel export.
- Multi-branch hotel support.

---

## 7. Software Requirement Specification (SRS)

### 7.1 Purpose

The purpose of this document is to define the functional and non-functional requirements of the
Hotel Management System so that the design, implementation and testing can be verified against
a clear baseline.

### 7.2 Product Perspective

The system is a standalone web application with three tiers:

1. **Presentation tier** — React single-page application.
2. **Application tier** — Express REST API.
3. **Data tier** — MySQL database.

### 7.3 User Classes

| User | Description |
|---|---|
| Administrator | The only user role. Logs in, manages all records, performs check-in/out and records payments. |

### 7.4 Operating Environment

- Modern web browser (Chrome, Edge, Firefox, Safari).
- Node.js runtime for the backend.
- MySQL server for persistence.

### 7.5 Assumptions and Dependencies

- The MySQL server is running and the `hotel_management` database has been created.
- One reservation belongs to exactly one customer and one room.
- Room price is captured in the reservation total at booking time for historical accuracy.
- A room marked **Maintenance** cannot be booked.
- Payment records are simulated; no real money is transferred.

### 7.6 External Interface Requirements

- **User interface:** React pages with sidebar navigation, tables, modals and forms.
- **API interface:** JSON over HTTP on port 5000.
- **Database interface:** `mysql2` connection pool with parameterized queries.
- **Printing:** browser print dialog for payment receipts.

---

## 8. Functional Requirements

| ID | Requirement | Description |
|---|---|---|
| FR-01 | Admin Login | The admin logs in with a username and password. Passwords are stored as bcrypt hashes. |
| FR-02 | Logout | The admin can log out, which invalidates the current session token. |
| FR-03 | Protected Access | Every API route except login requires a valid bearer token. |
| FR-04 | Dashboard | Show total rooms, available rooms, occupied rooms, total customers, total reservations, total revenue and recent bookings. |
| FR-05 | Room Management | Add, view, edit, delete, search and filter rooms by type and status. |
| FR-06 | Customer Management | Add, view, edit, delete and search customers. Email must be unique. |
| FR-07 | Reservation Management | Create, view, edit and cancel reservations by selecting a customer, room and dates. |
| FR-08 | Automatic Amount | The total amount is calculated as nights × price per night. |
| FR-09 | Double-Booking Prevention | A room cannot be reserved for dates that overlap an existing Confirmed or Checked-In reservation. |
| FR-10 | Check-in | A Confirmed reservation can be checked in; the room becomes Occupied. |
| FR-11 | Check-out | A Checked-In reservation can be checked out; the room becomes Available. |
| FR-12 | Payment Management | Add and delete payments, view payment history, and show total, paid and pending amounts. |
| FR-13 | Payment Methods | Cash, Card and UPI are supported. Overpayment is rejected. |
| FR-14 | Printable Receipt | A payment receipt can be viewed and printed from the browser. |
| FR-15 | Staff Management | Add, view, edit, delete and search staff members. |
| FR-16 | Validation and Messages | Invalid input is rejected with a clear error message; successful actions show a success message. |
| FR-17 | Delete Confirmation | Destructive actions ask for confirmation before running. |

---

## 9. Non-Functional Requirements

| ID | Requirement | Description |
|---|---|---|
| NFR-01 | Usability | Simple navigation, readable labels, consistent forms and clear feedback messages. |
| NFR-02 | Performance | Dashboard and list pages load quickly using indexed SQL queries and a connection pool. |
| NFR-03 | Security | bcrypt password hashing, bearer-token authentication, parameterized SQL, no plain-text passwords. |
| NFR-04 | Data Integrity | Primary keys, foreign keys, unique constraints and check constraints prevent invalid data. |
| NFR-05 | Reliability | Transactions are used for check-in and check-out so reservation and room status stay in sync. |
| NFR-06 | Maintainability | Clear separation of routes, controllers, middleware and configuration. |
| NFR-07 | Portability | Runs on any OS with Node.js and MySQL; tested on macOS. |
| NFR-08 | Responsiveness | Layout adapts to desktop, tablet and mobile screens. |
| NFR-09 | Scalability | Connection pooling and indexed date queries support growth. |
| NFR-10 | Consistency | One source of truth (MySQL) for all application data; no hardcoded business data. |

---

## 10. Hardware and Software Requirements

### Hardware (Development Machine)

| Component | Minimum | Recommended |
|---|---|---|
| Processor | Intel / Apple Silicon dual-core | Quad-core or better |
| RAM | 4 GB | 8 GB or more |
| Storage | 2 GB free | 5 GB free |
| Display | 1280 × 720 | 1920 × 1080 |

### Software

| Software | Version / Notes |
|---|---|
| Operating System | macOS (tested), also works on Windows / Linux |
| Node.js | 18 LTS or newer (tested with Node 26) |
| npm | 9 or newer |
| MySQL Server | 8.0 or newer (tested with Homebrew MySQL) |
| MySQL Client | `mysql` command-line client |
| Browser | Chrome / Edge / Firefox / Safari |
| Editor | VS Code or any code editor |

### Libraries

| Layer | Library | Purpose |
|---|---|---|
| Frontend | react, react-dom | UI components |
| Frontend | react-router-dom | Page routing |
| Frontend | bootstrap 5.3 (CDN) | Layout and components |
| Frontend | bootstrap-icons (CDN) | Simple icons |
| Backend | express | Web server and routing |
| Backend | mysql2 | MySQL connection pool |
| Backend | bcryptjs | Password hashing |
| Backend | cors | Cross-origin requests from React |
| Backend | dotenv | Environment configuration |

---

## 11. SDLC Phases

The project followed an incremental waterfall approach: each phase was completed and verified
before moving to the next.

| Phase | Activities Performed | Deliverable |
|---|---|---|
| 1. Requirement Analysis | Studied hotel workflows, listed modules, defined functional and non-functional requirements. | SRS, feature list |
| 2. System Design | Designed three-tier architecture, ER diagram, relational schema and normalization. | Architecture and ER diagrams |
| 3. Database Design | Created `hotel_management`, six tables, keys, constraints, indexes and sample data. | `database/hotel.sql` |
| 4. Backend Development | Set up Express, MySQL connection, auth middleware, controllers and routes. | REST API on port 5000 |
| 5. Frontend Development | Built React pages, sidebar, dashboard cards, tables, forms, modals and styling. | React app on port 3000 |
| 6. Integration | Connected every page to the API with `fetch`, added token handling and error messages. | Working full-stack app |
| 7. Testing | Ran API tests with `curl`, verified SQL data, tested UI in Chrome and mobile viewport. | 32 / 32 tests passed |
| 8. Documentation | Wrote SDLC report, test cases and setup guide, captured screenshots. | Documentation folder |
| 9. Deployment / Handover | Prepared run instructions and reset instructions for the evaluator. | README |

### Incremental Verification

- **Database first:** tables were loaded and row counts verified before any API code was written.
- **Backend next:** login, CRUD, overlap detection, check-in/out and payment limits were tested with HTTP requests.
- **Frontend last:** each page was compiled and captured as a screenshot with live database data.

---

## 12. System Architecture

### 12.1 Three-Tier Architecture

```mermaid
flowchart LR
    A[Admin Browser] -->|React UI| B[React Frontend<br/>localhost:3000]
    B -->|fetch JSON + Bearer token| C[Express REST API<br/>localhost:5000]
    C -->|Parameterized SQL via mysql2| D[(MySQL<br/>hotel_management)]
```

### 12.2 Request Flow

1. The admin opens the React app and logs in.
2. The frontend sends `POST /api/auth/login`.
3. Express checks the username and compares the password with the bcrypt hash in `Admin`.
4. On success, the server returns a bearer token, which the frontend stores in `localStorage`.
5. Every later request includes `Authorization: Bearer <token>`.
6. The auth middleware validates the token, the controller runs a parameterized SQL query, and
   JSON is returned to React.
7. React updates state and re-renders the page.

### 12.3 Layer Responsibilities

| Layer | Responsibilities |
|---|---|
| Frontend | Pages, forms, tables, search/filter controls, validation messages, token storage, API calls. |
| Backend | Routing, authentication, validation, business rules (overlap, amount, payment limits), SQL execution, error handling. |
| Database | Persistent storage, relationships, constraints, indexes, aggregate queries. |

### 12.4 Project Folder Structure

```
hotel-management-system/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── dashboardController.js
│   │   ├── roomController.js
│   │   ├── customerController.js
│   │   ├── reservationController.js
│   │   ├── paymentController.js
│   │   └── staffController.js
│   ├── middleware/auth.js
│   ├── routes/
│   ├── .env
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Alert.js
│   │   │   ├── Layout.js
│   │   │   ├── Modal.js
│   │   │   ├── Sidebar.js
│   │   │   └── StatusBadge.js
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Dashboard.js
│   │   │   ├── Rooms.js
│   │   │   ├── Customers.js
│   │   │   ├── Reservations.js
│   │   │   ├── CheckInOut.js
│   │   │   ├── Payments.js
│   │   │   └── Staff.js
│   │   ├── services/api.js
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   └── package.json
├── database/hotel.sql
└── documentation/
```

---

## 13. ER Diagram

```mermaid
erDiagram
    CUSTOMERS ||--o{ RESERVATIONS : places
    ROOMS ||--o{ RESERVATIONS : hosts
    RESERVATIONS ||--o{ PAYMENTS : receives

    ADMIN {
        int admin_id PK
        string username UK
        string password
        string full_name
    }

    ROOMS {
        int room_id PK
        string room_number UK
        string room_type
        decimal price_per_night
        int capacity
        string status
    }

    CUSTOMERS {
        int customer_id PK
        string full_name
        string email UK
        string phone
        text address
    }

    RESERVATIONS {
        int reservation_id PK
        int customer_id FK
        int room_id FK
        date check_in_date
        date check_out_date
        decimal total_amount
        string status
    }

    PAYMENTS {
        int payment_id PK
        int reservation_id FK
        decimal amount
        string payment_method
        date payment_date
    }

    STAFF {
        int staff_id PK
        string name
        string email UK
        string phone
        string role
        decimal salary
    }
```

### Relationships

| Relationship | Cardinality | Meaning |
|---|---|---|
| Customers → Reservations | 1 : M | One customer can make many reservations; each reservation belongs to one customer. |
| Rooms → Reservations | 1 : M | One room can appear in many reservations over time; each reservation uses one room. |
| Reservations → Payments | 1 : M | One reservation can have several part payments; each payment belongs to one reservation. |
| Admin | Standalone | Login account, not linked to other tables. |
| Staff | Standalone | Employee records, independent of bookings. |

---

## 14. Relational Schema

**Admin** (<u>admin_id</u>, username, password, full_name, created_at)
- `username` is UNIQUE.

**Rooms** (<u>room_id</u>, room_number, room_type, price_per_night, capacity, status, created_at)
- `room_number` is UNIQUE.
- `room_type` ∈ {Single, Double, Deluxe, Suite}.
- `status` ∈ {Available, Occupied, Maintenance}.

**Customers** (<u>customer_id</u>, full_name, email, phone, address, created_at)
- `email` is UNIQUE.

**Reservations** (<u>reservation_id</u>, *customer_id*, *room_id*, check_in_date, check_out_date, total_amount, status, created_at)
- `customer_id` references Customers(customer_id) — ON DELETE RESTRICT.
- `room_id` references Rooms(room_id) — ON DELETE RESTRICT.
- `status` ∈ {Confirmed, Checked-In, Checked-Out, Cancelled}.
- Index on `(room_id, check_in_date, check_out_date)` for overlap checks.

**Payments** (<u>payment_id</u>, *reservation_id*, amount, payment_method, payment_date, created_at)
- `reservation_id` references Reservations(reservation_id) — ON DELETE CASCADE.
- `payment_method` ∈ {Cash, Card, UPI}.

**Staff** (<u>staff_id</u>, name, email, phone, role, salary, created_at)
- `email` is UNIQUE.

### Constraints

| Constraint | Purpose |
|---|---|
| Primary keys | Uniquely identify every row. |
| Foreign keys | Enforce valid customer, room and reservation references. |
| UNIQUE | Prevent duplicate usernames, room numbers, customer emails and staff emails. |
| CHECK | Reject negative prices, invalid capacity, invalid dates and negative amounts. |
| ENUM | Restrict status and type values to allowed options. |

---

## 15. Database Normalization

### First Normal Form (1NF)

Every column stores a single atomic value. For example, a customer's address is one text field,
and each phone number is stored in one row rather than a comma-separated list. There are no
repeating groups. Each table has a primary key.

### Second Normal Form (2NF)

The tables are in 1NF and every non-key column depends on the whole primary key:

- `Rooms` is keyed by `room_id`; `room_type`, `price_per_night`, `capacity` and `status` describe
  that room only.
- `Payments` is keyed by `payment_id`; `amount`, `payment_method` and `payment_date` describe that
  single payment.
- `Reservations` is keyed by `reservation_id`; all its columns describe that one booking.

No non-key attribute depends on only part of a composite key, because surrogate primary keys are
used.

### Third Normal Form (3NF)

The tables are in 2NF and there are no transitive dependencies:

- Customer name, email, phone and address are stored once in `Customers`, not repeated in every
  reservation.
- Room number, type and price are stored once in `Rooms`.
- Payment details are stored once in `Payments`.
- Reservation rows reference customers and rooms by foreign key instead of duplicating their data.

**Note on `Reservations.total_amount`:** this value is a deliberate billing snapshot
(nights × price at booking time). If the room price changes later, old reservations must keep
their original amount, so storing the calculated total is correct business design rather than
redundant data.

---

## 16. GUI Screenshots

### 16.1 Login Page

![Login page](screenshots/01-login.png)

### 16.2 Dashboard

![Dashboard](screenshots/02-dashboard.png)

### 16.3 Room Management

![Rooms](screenshots/03-rooms.png)

### 16.4 Add Room Form

![Add room](screenshots/09-add-room-form.png)

### 16.5 Customer Management

![Customers](screenshots/04-customers.png)

### 16.6 Reservation Management

![Reservations](screenshots/05-reservations.png)

### 16.7 Check-in / Check-out

![Check-in and check-out](screenshots/06-checkin-checkout.png)

### 16.8 Payment Management

![Payments](screenshots/07-payments.png)

### 16.9 Printable Payment Receipt

![Receipt](screenshots/10-payment-receipt.png)

### 16.10 Staff Management

![Staff](screenshots/08-staff.png)

---

## 17. Source Code

The complete source code is provided in the project folder. The main files and their
responsibilities are listed below.

### 17.1 Backend Files

| File | Responsibility |
|---|---|
| `backend/server.js` | Creates the Express app, registers middleware and routes, starts the server. |
| `backend/config/db.js` | Creates the `mysql2` connection pool using `.env` values. |
| `backend/middleware/auth.js` | Creates, validates and removes bearer tokens. |
| `backend/controllers/authController.js` | Login with bcrypt comparison and logout. |
| `backend/controllers/dashboardController.js` | Aggregate SQL for dashboard cards and recent bookings. |
| `backend/controllers/roomController.js` | Room CRUD, search and filters. |
| `backend/controllers/customerController.js` | Customer CRUD and search. |
| `backend/controllers/reservationController.js` | Reservation CRUD, overlap check, amount calculation, check-in/out. |
| `backend/controllers/paymentController.js` | Payments, balances and summary. |
| `backend/controllers/staffController.js` | Staff CRUD. |
| `backend/routes/*.js` | Express routers for each module, protected by auth middleware. |

### 17.2 Frontend Files

| File | Responsibility |
|---|---|
| `frontend/src/App.js` | Router and protected route wrapper. |
| `frontend/src/components/Layout.js` | Sidebar + topbar shell. |
| `frontend/src/components/Sidebar.js` | Navigation and logout. |
| `frontend/src/components/Modal.js` | Reusable modal for forms and receipts. |
| `frontend/src/components/Alert.js` | Success and error messages. |
| `frontend/src/components/StatusBadge.js` | Colored status badges. |
| `frontend/src/services/api.js` | Fetch wrapper with token header and 401 handling. |
| `frontend/src/pages/*.js` | Login, Dashboard, Rooms, Customers, Reservations, Check-in/out, Payments, Staff. |
| `frontend/src/App.css` | Beige / gold / navy theme, layout, tables, forms, responsive and print styles. |

### 17.3 Key API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/login` | Authenticate admin |
| POST | `/api/auth/logout` | Invalidate token |
| GET | `/api/dashboard/stats` | Dashboard statistics |
| GET / POST | `/api/rooms` | List / create rooms |
| GET / PUT / DELETE | `/api/rooms/:id` | Read / update / delete room |
| GET / POST | `/api/customers` | List / create customers |
| GET / PUT / DELETE | `/api/customers/:id` | Read / update / delete customer |
| GET / POST | `/api/reservations` | List / create reservations |
| GET / PUT / DELETE | `/api/reservations/:id` | Read / update / cancel reservation |
| PUT | `/api/reservations/:id/checkin` | Check in |
| PUT | `/api/reservations/:id/checkout` | Check out |
| GET / POST | `/api/payments` | List / create payments |
| GET | `/api/payments/summary` | Paid and pending per reservation |
| DELETE | `/api/payments/:id` | Delete payment |
| GET / POST | `/api/staff` | List / create staff |
| GET / PUT / DELETE | `/api/staff/:id` | Read / update / delete staff |

### 17.4 Key SQL Operations Used

| Operation | Example Location |
|---|---|
| INSERT | Add room, customer, reservation, payment, staff |
| SELECT | Lists, dashboard, login |
| UPDATE | Edit room/customer/reservation/staff, check-in/out |
| DELETE | Delete room/customer/payment/staff, cancel reservation |
| JOIN | Reservations with customers and rooms; payments with reservations |
| WHERE | Search, filters, overlap detection |
| GROUP BY | Payment summary per reservation |
| ORDER BY | Recent bookings, lists |
| COUNT() | Dashboard totals |
| SUM() | Revenue and paid amounts |
| LEFT JOIN + IFNULL | Paid and pending balances |

### 17.5 Overlap Prevention Query

The backend rejects a new reservation when an existing active booking for the same room
intersects the requested dates:

```sql
SELECT reservation_id
FROM Reservations
WHERE room_id = ?
  AND status IN ('Confirmed', 'Checked-In')
  AND check_in_date < ?      -- new check-out date
  AND check_out_date > ?;    -- new check-in date
```

If any row is returned, the API responds with HTTP 409 and the message
"This room is already booked for the selected dates".

---

## 18. Testing Document

Testing was performed manually at three levels:

1. **Database level** — row counts and SQL queries were verified in the MySQL client.
2. **API level** — every endpoint was called with `curl`, including invalid and edge cases.
3. **UI level** — every page was opened in Chrome, forms were submitted, and screenshots were captured.

### 18.1 Result Summary

| Module | Test Cases | Passed | Failed |
|---|---|---|---|
| Authentication | 4 | 4 | 0 |
| Dashboard | 1 | 1 | 0 |
| Rooms | 7 | 7 | 0 |
| Customers | 6 | 6 | 0 |
| Reservations | 4 | 4 | 0 |
| Check-in / Check-out | 3 | 3 | 0 |
| Payments | 3 | 3 | 0 |
| Staff | 2 | 2 | 0 |
| Validation / UI | 2 | 2 | 0 |
| **Total** | **32** | **32** | **0** |

### 18.2 Representative Test Cases

| ID | Scenario | Input | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| TC-01 | Valid admin login | admin / admin123 | Dashboard opens | Dashboard opened | Passed |
| TC-02 | Wrong password | admin / wrong | Error message | Error shown | Passed |
| TC-07 | Duplicate room number | 201 twice | Duplicate rejected | Rejected | Passed |
| TC-11 | Delete room with history | Delete booked room | Deletion blocked | Blocked with message | Passed |
| TC-14 | Duplicate customer email | Same email twice | Duplicate rejected | Rejected | Passed |
| TC-18 | Automatic total | 3 nights × ₹4500 | ₹13,500 | ₹13,500 | Passed |
| TC-19 | Overlapping booking | Same room, overlapping dates | HTTP 409 error | Rejected | Passed |
| TC-21 | Check-in | Confirmed reservation | Room Occupied | Room Occupied | Passed |
| TC-22 | Check-out | Checked-In reservation | Room Available | Room Available | Passed |
| TC-26 | Overpayment | Pay more than pending | Rejected | Rejected | Passed |
| TC-27 | Printable receipt | Click Print | Print dialog | Receipt printed | Passed |
| TC-32 | Responsive layout | Mobile width | Layout adapts | Adapted | Passed |

The complete 32-case table with inputs, expected results and actual results is provided in
`documentation/Test_Cases.md`.

---

## 19. Conclusion

The Hotel Management System successfully digitizes the core operations of a hotel. It provides a
secure admin login, a live dashboard, complete room, customer, reservation, payment and staff
management, automatic booking amount calculation, double-booking prevention, check-in/check-out
with synchronized room status, partial payment tracking and printable receipts.

The project demonstrates the practical use of relational database concepts — primary keys,
foreign keys, one-to-many relationships, normalization, constraints, joins, grouping and
aggregate functions — inside a real full-stack application. The three-tier architecture keeps the
React frontend, Express backend and MySQL database independent and maintainable.

All modules were tested and 32 out of 32 manual test cases passed. The system meets its
objectives and provides a solid foundation for future enhancements such as online payments,
customer self-service, notifications and multi-branch support.

---

## Appendix A — Default Credentials

| Field | Value |
|---|---|
| Username | `admin` |
| Password | `admin123` |

Passwords are stored in MySQL as bcrypt hashes, not plain text.

## Appendix B — How to Run

### One-command start (recommended)

```bash
# Run once to create the database
npm run db:setup

# Start MySQL, backend and frontend together
npm run dev
```

`npm run dev` starts MySQL if needed, installs missing dependencies, then launches the
Express API on port 5000 and the React app on port 3000. Press `Ctrl+C` to stop the backend
and frontend.

### Manual start (alternative)

```bash
# 1. Create the database
mysql -u root -p < database/hotel.sql

# 2. Start the backend
cd backend
npm install
npm start

# 3. Start the frontend (new terminal)
cd frontend
npm install
npm start
```

Open http://localhost:3000 and log in with `admin` / `admin123`.

## Appendix C — Reset the Database

```bash
npm run db:setup
```

or manually:

```bash
mysql -u root -p < database/hotel.sql
```

This drops and recreates all tables with fresh sample data.
