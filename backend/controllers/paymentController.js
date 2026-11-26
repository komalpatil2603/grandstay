const pool = require('../config/db');

const PAYMENT_METHODS = ['Cash', 'Card', 'UPI'];

function isValidDate(value) {
  if (!value || typeof value !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return !isNaN(date.getTime());
}

async function getPayments(req, res) {
  try {
    const { search } = req.query;
    let sql = `
      SELECT p.payment_id, p.reservation_id, p.amount, p.payment_method, p.payment_date,
             r.total_amount, c.full_name AS customer_name, rm.room_number,
             (SELECT IFNULL(SUM(p2.amount), 0) FROM Payments p2 WHERE p2.reservation_id = p.reservation_id) AS paid_amount,
             r.total_amount - (SELECT IFNULL(SUM(p2.amount), 0) FROM Payments p2 WHERE p2.reservation_id = p.reservation_id) AS pending_amount
      FROM Payments p
      JOIN Reservations r ON p.reservation_id = r.reservation_id
      JOIN Customers c ON r.customer_id = c.customer_id
      JOIN Rooms rm ON r.room_id = rm.room_id
      WHERE 1 = 1
    `;
    const params = [];

    if (search) {
      sql += ' AND (c.full_name LIKE ? OR p.payment_method LIKE ? OR rm.room_number LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY p.payment_date DESC, p.payment_id DESC';

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load payments' });
  }
}

async function getPaymentSummary(req, res) {
  try {
    const [rows] = await pool.query(`
      SELECT r.reservation_id, c.full_name AS customer_name, rm.room_number,
             r.total_amount, r.status,
             IFNULL(SUM(p.amount), 0) AS paid_amount,
             r.total_amount - IFNULL(SUM(p.amount), 0) AS pending_amount
      FROM Reservations r
      JOIN Customers c ON r.customer_id = c.customer_id
      JOIN Rooms rm ON r.room_id = rm.room_id
      LEFT JOIN Payments p ON r.reservation_id = p.reservation_id
      GROUP BY r.reservation_id, c.full_name, rm.room_number, r.total_amount, r.status
      ORDER BY r.reservation_id DESC
    `);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load payment summary' });
  }
}

async function getPaymentsByReservation(req, res) {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM Payments WHERE reservation_id = ? ORDER BY payment_date DESC, payment_id DESC',
      [req.params.reservationId]
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load reservation payments' });
  }
}

async function createPayment(req, res) {
  try {
    const reservation_id = parseInt(req.body.reservation_id, 10);
    const amount = Number(req.body.amount);
    const { payment_method, payment_date } = req.body;

    if (!reservation_id) {
      return res.status(400).json({ message: 'Reservation is required' });
    }
    if (isNaN(amount) || amount <= 0) {
      return res.status(400).json({ message: 'Amount must be greater than zero' });
    }
    if (!PAYMENT_METHODS.includes(payment_method)) {
      return res.status(400).json({ message: 'Payment method must be Cash, Card or UPI' });
    }
    if (!isValidDate(payment_date)) {
      return res.status(400).json({ message: 'A valid payment date is required' });
    }

    const [reservations] = await pool.query('SELECT * FROM Reservations WHERE reservation_id = ?', [reservation_id]);
    if (reservations.length === 0) {
      return res.status(400).json({ message: 'Reservation not found' });
    }

    const [[paidRow]] = await pool.query(
      'SELECT IFNULL(SUM(amount), 0) AS paid FROM Payments WHERE reservation_id = ?',
      [reservation_id]
    );

    const paid = Number(paidRow.paid);
    const pending = Number(reservations[0].total_amount) - paid;

    if (amount > pending + 0.001) {
      return res.status(400).json({ message: `Amount exceeds the pending balance of ${pending.toFixed(2)}` });
    }

    const [result] = await pool.query(
      'INSERT INTO Payments (reservation_id, amount, payment_method, payment_date) VALUES (?, ?, ?, ?)',
      [reservation_id, amount, payment_method, payment_date]
    );

    res.status(201).json({
      message: 'Payment recorded successfully',
      payment_id: result.insertId,
      pending_after: Math.round((pending - amount) * 100) / 100
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not record payment' });
  }
}

async function deletePayment(req, res) {
  try {
    const [result] = await pool.query('DELETE FROM Payments WHERE payment_id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    res.json({ message: 'Payment deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not delete payment' });
  }
}

module.exports = {
  getPayments,
  getPaymentSummary,
  getPaymentsByReservation,
  createPayment,
  deletePayment
};
