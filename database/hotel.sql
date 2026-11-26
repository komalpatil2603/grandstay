-- ============================================================
-- HOTEL MANAGEMENT SYSTEM - MySQL Database Script
-- Database : hotel_management
-- Engine   : InnoDB (supports foreign keys)
-- ============================================================

CREATE DATABASE IF NOT EXISTS hotel_management;
USE hotel_management;

-- Drop in child-to-parent order so foreign keys do not block
DROP TABLE IF EXISTS Payments;
DROP TABLE IF EXISTS Reservations;
DROP TABLE IF EXISTS Customers;
DROP TABLE IF EXISTS Rooms;
DROP TABLE IF EXISTS Staff;
DROP TABLE IF EXISTS Admin;

-- ============================================================
-- 1. ADMIN
-- Stores login accounts for the admin dashboard.
-- ============================================================
CREATE TABLE Admin (
    admin_id   INT AUTO_INCREMENT PRIMARY KEY,
    username   VARCHAR(50)  NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,          -- bcrypt hash, never plain text
    full_name  VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 2. ROOMS
-- One row per physical room.
-- ============================================================
CREATE TABLE Rooms (
    room_id        INT AUTO_INCREMENT PRIMARY KEY,
    room_number    VARCHAR(10)  NOT NULL UNIQUE,
    room_type      ENUM('Single','Double','Deluxe','Suite') NOT NULL,
    price_per_night DECIMAL(10,2) NOT NULL,
    capacity       INT NOT NULL,
    status         ENUM('Available','Occupied','Maintenance') NOT NULL DEFAULT 'Available',
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_room_price    CHECK (price_per_night >= 0),
    CONSTRAINT chk_room_capacity CHECK (capacity > 0)
);

-- ============================================================
-- 3. CUSTOMERS
-- One row per guest. Email is unique so no duplicate customers.
-- ============================================================
CREATE TABLE Customers (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name   VARCHAR(100) NOT NULL,
    email       VARCHAR(100) NOT NULL UNIQUE,
    phone       VARCHAR(15)  NOT NULL,
    address     TEXT,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 4. RESERVATIONS
-- Links one customer to one room for a date range.
-- ON DELETE RESTRICT keeps booking history safe.
-- ============================================================
CREATE TABLE Reservations (
    reservation_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id    INT NOT NULL,
    room_id        INT NOT NULL,
    check_in_date  DATE NOT NULL,
    check_out_date DATE NOT NULL,
    total_amount   DECIMAL(10,2) NOT NULL,
    status         ENUM('Confirmed','Checked-In','Checked-Out','Cancelled')
                   NOT NULL DEFAULT 'Confirmed',
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_res_customer FOREIGN KEY (customer_id)
        REFERENCES Customers(customer_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_res_room FOREIGN KEY (room_id)
        REFERENCES Rooms(room_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT chk_res_dates  CHECK (check_out_date > check_in_date),
    CONSTRAINT chk_res_amount CHECK (total_amount >= 0),
    INDEX idx_res_dates (room_id, check_in_date, check_out_date)
);

-- ============================================================
-- 5. PAYMENTS
-- Many payments can belong to one reservation (part payments).
-- ============================================================
CREATE TABLE Payments (
    payment_id      INT AUTO_INCREMENT PRIMARY KEY,
    reservation_id  INT NOT NULL,
    amount          DECIMAL(10,2) NOT NULL,
    payment_method  ENUM('Cash','Card','UPI') NOT NULL,
    payment_date    DATE NOT NULL,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pay_reservation FOREIGN KEY (reservation_id)
        REFERENCES Reservations(reservation_id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT chk_pay_amount CHECK (amount > 0)
);

-- ============================================================
-- 6. STAFF
-- Hotel employees.
-- ============================================================
CREATE TABLE Staff (
    staff_id   INT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    email      VARCHAR(100) NOT NULL UNIQUE,
    phone      VARCHAR(15)  NOT NULL,
    role       VARCHAR(50)  NOT NULL,
    salary     DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_staff_salary CHECK (salary >= 0)
);

-- ============================================================
-- SAMPLE DATA
-- ============================================================

-- Default admin login -> username: admin | password: admin123
INSERT INTO Admin (username, password, full_name) VALUES
('admin', '$2b$10$ZcuEg2n7SmoFFfnkoXf8O.NXiJDf/muDRwAxEzJvKxGyR3N0lU2Si', 'Hotel Administrator');

INSERT INTO Rooms (room_number, room_type, price_per_night, capacity, status) VALUES
('101', 'Single', 1500.00, 1, 'Available'),
('102', 'Single', 1500.00, 1, 'Available'),
('103', 'Double', 2500.00, 2, 'Occupied'),
('104', 'Double', 2500.00, 2, 'Available'),
('105', 'Deluxe', 4000.00, 3, 'Available'),
('106', 'Deluxe', 4000.00, 3, 'Maintenance'),
('107', 'Suite',  6500.00, 4, 'Available'),
('108', 'Suite',  6500.00, 4, 'Available'),
('109', 'Double', 2500.00, 2, 'Available'),
('110', 'Single', 1500.00, 1, 'Available');

INSERT INTO Customers (full_name, email, phone, address) VALUES
('Rahul Sharma',   'rahul.sharma@example.com', '9876543210', '12 MG Road, Pune'),
('Priya Patel',    'priya.patel@example.com',  '9823456781', '45 FC Road, Pune'),
('Amit Verma',     'amit.verma@example.com',   '9765432109', '7 Station Road, Mumbai'),
('Sneha Joshi',    'sneha.joshi@example.com',  '9911223344', '88 Lake View, Nagpur'),
('Vikram Singh',   'vikram.singh@example.com', '9001122334', '21 Hill Side, Nashik');

INSERT INTO Reservations (customer_id, room_id, check_in_date, check_out_date, total_amount, status) VALUES
(1, 1, '2026-11-20', '2026-11-23',  4500.00, 'Checked-Out'),
(2, 3, '2026-11-25', '2026-11-28',  7500.00, 'Checked-In'),
(3, 5, '2026-12-01', '2026-12-04', 12000.00, 'Confirmed'),
(4, 7, '2026-12-10', '2026-12-12', 13000.00, 'Confirmed'),
(5, 4, '2026-11-15', '2026-11-18',  7500.00, 'Checked-Out'),
(1, 2, '2026-11-10', '2026-11-12',  3000.00, 'Cancelled');

INSERT INTO Payments (reservation_id, amount, payment_method, payment_date) VALUES
(1,  4500.00, 'Cash', '2026-11-23'),
(2,  5000.00, 'Card', '2026-11-25'),
(3,  6000.00, 'UPI',  '2026-11-26'),
(4, 13000.00, 'Card', '2026-11-26'),
(5,  7500.00, 'Cash', '2026-11-18');

INSERT INTO Staff (name, email, phone, role, salary) VALUES
('Anil Deshmukh', 'anil.d@hotel.com',  '9812345670', 'Manager',          55000.00),
('Meera Iyer',    'meera.i@hotel.com', '9823456780', 'Receptionist',     28000.00),
('Rohit Kulkarni','rohit.k@hotel.com', '9834567890', 'Housekeeping',     22000.00),
('Fatima Sheikh', 'fatima.s@hotel.com','9845678901', 'Chef',             35000.00);

-- ============================================================
-- VERIFY DATA (run these any time in MySQL)
-- ============================================================
-- SELECT * FROM Rooms;
-- SELECT * FROM Customers;
-- SELECT * FROM Reservations;
-- SELECT * FROM Payments;
-- SELECT * FROM Staff;

-- Example JOIN: reservations with customer and room details
-- SELECT r.reservation_id, c.full_name, rm.room_number, r.check_in_date,
--        r.check_out_date, r.total_amount, r.status
-- FROM Reservations r
-- JOIN Customers c ON r.customer_id = c.customer_id
-- JOIN Rooms rm ON r.room_id = rm.room_id
-- ORDER BY r.check_in_date DESC;

-- Example GROUP BY: revenue collected per payment method
-- SELECT payment_method, COUNT(*) AS payments, SUM(amount) AS total
-- FROM Payments GROUP BY payment_method ORDER BY total DESC;

-- Example: paid vs pending per reservation
-- SELECT r.reservation_id, r.total_amount,
--        IFNULL(SUM(p.amount), 0) AS paid,
--        r.total_amount - IFNULL(SUM(p.amount), 0) AS pending
-- FROM Reservations r
-- LEFT JOIN Payments p ON r.reservation_id = p.reservation_id
-- GROUP BY r.reservation_id, r.total_amount;
