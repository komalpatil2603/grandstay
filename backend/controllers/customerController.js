const pool = require('../config/db');

async function getCustomers(req, res) {
  try {
    const { search } = req.query;
    let sql = 'SELECT * FROM Customers WHERE 1 = 1';
    const params = [];

    if (search) {
      sql += ' AND (full_name LIKE ? OR email LIKE ? OR phone LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY customer_id DESC';

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load customers' });
  }
}

async function getCustomer(req, res) {
  try {
    const [rows] = await pool.query('SELECT * FROM Customers WHERE customer_id = ?', [req.params.id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load customer' });
  }
}

function validateCustomer(body) {
  const fullName = String(body.full_name || '').trim();
  const email = String(body.email || '').trim();
  const phone = String(body.phone || '').trim();

  if (!fullName) return 'Full name is required';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'A valid email address is required';
  if (!/^[0-9+\-\s]{7,15}$/.test(phone)) return 'A valid phone number is required';

  return null;
}

async function createCustomer(req, res) {
  try {
    const error = validateCustomer(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const full_name = String(req.body.full_name).trim();
    const email = String(req.body.email).trim();
    const phone = String(req.body.phone).trim();
    const address = String(req.body.address || '').trim();

    const [result] = await pool.query(
      'INSERT INTO Customers (full_name, email, phone, address) VALUES (?, ?, ?, ?)',
      [full_name, email, phone, address]
    );

    res.status(201).json({ message: 'Customer added successfully', customer_id: result.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'A customer with this email already exists' });
    }
    console.error(err);
    res.status(500).json({ message: 'Could not add customer' });
  }
}

async function updateCustomer(req, res) {
  try {
    const [existing] = await pool.query('SELECT customer_id FROM Customers WHERE customer_id = ?', [req.params.id]);

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    const error = validateCustomer(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const full_name = String(req.body.full_name).trim();
    const email = String(req.body.email).trim();
    const phone = String(req.body.phone).trim();
    const address = String(req.body.address || '').trim();

    await pool.query(
      'UPDATE Customers SET full_name = ?, email = ?, phone = ?, address = ? WHERE customer_id = ?',
      [full_name, email, phone, address, req.params.id]
    );

    res.json({ message: 'Customer updated successfully' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'A customer with this email already exists' });
    }
    console.error(err);
    res.status(500).json({ message: 'Could not update customer' });
  }
}

async function deleteCustomer(req, res) {
  try {
    const [existing] = await pool.query('SELECT customer_id FROM Customers WHERE customer_id = ?', [req.params.id]);

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    const [[used]] = await pool.query(
      'SELECT COUNT(*) AS count FROM Reservations WHERE customer_id = ?',
      [req.params.id]
    );

    if (used.count > 0) {
      return res.status(400).json({ message: 'Cannot delete this customer because they have reservation records' });
    }

    await pool.query('DELETE FROM Customers WHERE customer_id = ?', [req.params.id]);
    res.json({ message: 'Customer deleted successfully' });
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({ message: 'Cannot delete this customer because they have reservation records' });
    }
    console.error(err);
    res.status(500).json({ message: 'Could not delete customer' });
  }
}

module.exports = { getCustomers, getCustomer, createCustomer, updateCustomer, deleteCustomer };
