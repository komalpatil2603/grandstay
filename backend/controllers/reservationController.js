const pool = require('../config/db');

const ACTIVE_STATUSES = "('Confirmed', 'Checked-In')";

function isValidDate(value) {
  if (!value || typeof value !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return !isNaN(date.getTime());
}

function nightsBetween(checkIn, checkOut) {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  return Math.round((end - start) / (1000 * 60 * 60 * 24));
}

async function hasOverlap(roomId, checkIn, checkOut, excludeId) {
  let sql = `SELECT reservation_id FROM Reservations
             WHERE room_id = ? AND status IN ${ACTIVE_STATUSES}
             AND check_in_date < ? AND check_out_date > ?`;
  const params = [roomId, checkOut, checkIn];

  if (excludeId) {
    sql += ' AND reservation_id <> ?';
    params.push(excludeId);
  }

  const [rows] = await pool.query(sql, params);
  return rows.length > 0;
}

async function getReservations(req, res) {
  try {
    const { search, status } = req.query;
    let sql = `
      SELECT r.*, c.full_name AS customer_name, c.email AS customer_email,
             c.phone AS customer_phone, rm.room_number, rm.room_type,
             rm.price_per_night
      FROM Reservations r
      JOIN Customers c ON r.customer_id = c.customer_id
      JOIN Rooms rm ON r.room_id = rm.room_id
      WHERE 1 = 1
    `;
    const params = [];

    if (search) {
      sql += ' AND (c.full_name LIKE ? OR c.email LIKE ? OR rm.room_number LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (status) {
      sql += ' AND r.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY r.check_in_date DESC, r.reservation_id DESC';

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load reservations' });
  }
}

async function getReservation(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT r.*, c.full_name AS customer_name, c.email AS customer_email,
              c.phone AS customer_phone, rm.room_number, rm.room_type
       FROM Reservations r
       JOIN Customers c ON r.customer_id = c.customer_id
       JOIN Rooms rm ON r.room_id = rm.room_id
       WHERE r.reservation_id = ?`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load reservation' });
  }
}

async function createReservation(req, res) {
  try {
    const customer_id = parseInt(req.body.customer_id, 10);
    const room_id = parseInt(req.body.room_id, 10);
    const { check_in_date, check_out_date } = req.body;

    if (!customer_id || !room_id) {
      return res.status(400).json({ message: 'Customer and room are required' });
    }
    if (!isValidDate(check_in_date) || !isValidDate(check_out_date)) {
      return res.status(400).json({ message: 'Valid check-in and check-out dates are required' });
    }
    if (check_out_date <= check_in_date) {
      return res.status(400).json({ message: 'Check-out date must be after check-in date' });
    }

    const [customers] = await pool.query('SELECT customer_id FROM Customers WHERE customer_id = ?', [customer_id]);
    if (customers.length === 0) {
      return res.status(400).json({ message: 'Selected customer does not exist' });
    }

    const [rooms] = await pool.query('SELECT * FROM Rooms WHERE room_id = ?', [room_id]);
    if (rooms.length === 0) {
      return res.status(400).json({ message: 'Selected room does not exist' });
    }

    const room = rooms[0];
    if (room.status === 'Maintenance') {
      return res.status(400).json({ message: 'This room is under maintenance' });
    }

    if (await hasOverlap(room_id, check_in_date, check_out_date)) {
      return res.status(409).json({ message: 'This room is already booked for the selected dates' });
    }

    const nights = nightsBetween(check_in_date, check_out_date);
    if (nights <= 0) {
      return res.status(400).json({ message: 'Invalid stay duration' });
    }

    const totalAmount = Math.round(nights * Number(room.price_per_night) * 100) / 100;

    const [result] = await pool.query(
      `INSERT INTO Reservations
       (customer_id, room_id, check_in_date, check_out_date, total_amount, status)
       VALUES (?, ?, ?, ?, ?, 'Confirmed')`,
      [customer_id, room_id, check_in_date, check_out_date, totalAmount]
    );

    res.status(201).json({
      message: 'Reservation created successfully',
      reservation_id: result.insertId,
      total_amount: totalAmount
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not create reservation' });
  }
}

async function updateReservation(req, res) {
  try {
    const [existingRows] = await pool.query('SELECT * FROM Reservations WHERE reservation_id = ?', [req.params.id]);
    if (existingRows.length === 0) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    const existing = existingRows[0];
    if (existing.status !== 'Confirmed') {
      return res.status(400).json({ message: 'Only confirmed reservations can be edited' });
    }

    const customer_id = parseInt(req.body.customer_id, 10);
    const room_id = parseInt(req.body.room_id, 10);
    const { check_in_date, check_out_date } = req.body;

    if (!customer_id || !room_id) {
      return res.status(400).json({ message: 'Customer and room are required' });
    }
    if (!isValidDate(check_in_date) || !isValidDate(check_out_date)) {
      return res.status(400).json({ message: 'Valid check-in and check-out dates are required' });
    }
    if (check_out_date <= check_in_date) {
      return res.status(400).json({ message: 'Check-out date must be after check-in date' });
    }

    const [customers] = await pool.query('SELECT customer_id FROM Customers WHERE customer_id = ?', [customer_id]);
    if (customers.length === 0) {
      return res.status(400).json({ message: 'Selected customer does not exist' });
    }

    const [rooms] = await pool.query('SELECT * FROM Rooms WHERE room_id = ?', [room_id]);
    if (rooms.length === 0) {
      return res.status(400).json({ message: 'Selected room does not exist' });
    }

    const room = rooms[0];
    if (room.status === 'Maintenance') {
      return res.status(400).json({ message: 'This room is under maintenance' });
    }

    if (await hasOverlap(room_id, check_in_date, check_out_date, existing.reservation_id)) {
      return res.status(409).json({ message: 'This room is already booked for the selected dates' });
    }

    const nights = nightsBetween(check_in_date, check_out_date);
    const totalAmount = Math.round(nights * Number(room.price_per_night) * 100) / 100;

    await pool.query(
      `UPDATE Reservations
       SET customer_id = ?, room_id = ?, check_in_date = ?, check_out_date = ?, total_amount = ?
       WHERE reservation_id = ?`,
      [customer_id, room_id, check_in_date, check_out_date, totalAmount, existing.reservation_id]
    );

    res.json({ message: 'Reservation updated successfully', total_amount: totalAmount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not update reservation' });
  }
}

async function cancelReservation(req, res) {
  try {
    const [rows] = await pool.query('SELECT * FROM Reservations WHERE reservation_id = ?', [req.params.id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    const reservation = rows[0];

    if (reservation.status === 'Checked-In') {
      return res.status(400).json({ message: 'Cannot cancel a checked-in reservation. Please check out first' });
    }
    if (reservation.status === 'Checked-Out') {
      return res.status(400).json({ message: 'A checked-out reservation cannot be cancelled' });
    }
    if (reservation.status === 'Cancelled') {
      return res.status(400).json({ message: 'This reservation is already cancelled' });
    }

    await pool.query("UPDATE Reservations SET status = 'Cancelled' WHERE reservation_id = ?", [req.params.id]);

    res.json({ message: 'Reservation cancelled successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not cancel reservation' });
  }
}

async function checkIn(req, res) {
  let connection;

  try {
    const [rows] = await pool.query('SELECT * FROM Reservations WHERE reservation_id = ?', [req.params.id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    const reservation = rows[0];

    if (reservation.status !== 'Confirmed') {
      return res.status(400).json({ message: 'Only confirmed reservations can be checked in' });
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    await connection.query("UPDATE Reservations SET status = 'Checked-In' WHERE reservation_id = ?", [
      reservation.reservation_id
    ]);
    await connection.query("UPDATE Rooms SET status = 'Occupied' WHERE room_id = ?", [reservation.room_id]);

    await connection.commit();
    res.json({ message: 'Customer checked in successfully' });
  } catch (err) {
    if (connection) await connection.rollback();
    console.error(err);
    res.status(500).json({ message: 'Check-in failed' });
  } finally {
    if (connection) connection.release();
  }
}

async function checkOut(req, res) {
  let connection;

  try {
    const [rows] = await pool.query('SELECT * FROM Reservations WHERE reservation_id = ?', [req.params.id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    const reservation = rows[0];

    if (reservation.status !== 'Checked-In') {
      return res.status(400).json({ message: 'Only checked-in reservations can be checked out' });
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    await connection.query("UPDATE Reservations SET status = 'Checked-Out' WHERE reservation_id = ?", [
      reservation.reservation_id
    ]);
    await connection.query("UPDATE Rooms SET status = 'Available' WHERE room_id = ?", [reservation.room_id]);

    await connection.commit();
    res.json({ message: 'Customer checked out successfully' });
  } catch (err) {
    if (connection) await connection.rollback();
    console.error(err);
    res.status(500).json({ message: 'Check-out failed' });
  } finally {
    if (connection) connection.release();
  }
}

module.exports = {
  getReservations,
  getReservation,
  createReservation,
  updateReservation,
  cancelReservation,
  checkIn,
  checkOut
};
