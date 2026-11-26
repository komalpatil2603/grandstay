const pool = require('../config/db');

async function getStaff(req, res) {
  try {
    const { search } = req.query;
    let sql = 'SELECT * FROM Staff WHERE 1 = 1';
    const params = [];

    if (search) {
      sql += ' AND (name LIKE ? OR email LIKE ? OR role LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY staff_id DESC';

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load staff' });
  }
}

async function getStaffMember(req, res) {
  try {
    const [rows] = await pool.query('SELECT * FROM Staff WHERE staff_id = ?', [req.params.id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Staff member not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load staff member' });
  }
}

function validateStaff(body) {
  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim();
  const phone = String(body.phone || '').trim();
  const role = String(body.role || '').trim();
  const salary = Number(body.salary);

  if (!name) return 'Name is required';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'A valid email address is required';
  if (!/^[0-9+\-\s]{7,15}$/.test(phone)) return 'A valid phone number is required';
  if (!role) return 'Role is required';
  if (isNaN(salary) || salary < 0) return 'Salary must be a positive number';

  return null;
}

async function createStaff(req, res) {
  try {
    const error = validateStaff(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const name = String(req.body.name).trim();
    const email = String(req.body.email).trim();
    const phone = String(req.body.phone).trim();
    const role = String(req.body.role).trim();
    const salary = Number(req.body.salary);

    const [result] = await pool.query(
      'INSERT INTO Staff (name, email, phone, role, salary) VALUES (?, ?, ?, ?, ?)',
      [name, email, phone, role, salary]
    );

    res.status(201).json({ message: 'Staff member added successfully', staff_id: result.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'A staff member with this email already exists' });
    }
    console.error(err);
    res.status(500).json({ message: 'Could not add staff member' });
  }
}

async function updateStaff(req, res) {
  try {
    const [existing] = await pool.query('SELECT staff_id FROM Staff WHERE staff_id = ?', [req.params.id]);

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Staff member not found' });
    }

    const error = validateStaff(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const name = String(req.body.name).trim();
    const email = String(req.body.email).trim();
    const phone = String(req.body.phone).trim();
    const role = String(req.body.role).trim();
    const salary = Number(req.body.salary);

    await pool.query(
      'UPDATE Staff SET name = ?, email = ?, phone = ?, role = ?, salary = ? WHERE staff_id = ?',
      [name, email, phone, role, salary, req.params.id]
    );

    res.json({ message: 'Staff member updated successfully' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'A staff member with this email already exists' });
    }
    console.error(err);
    res.status(500).json({ message: 'Could not update staff member' });
  }
}

async function deleteStaff(req, res) {
  try {
    const [result] = await pool.query('DELETE FROM Staff WHERE staff_id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Staff member not found' });
    }

    res.json({ message: 'Staff member deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not delete staff member' });
  }
}

module.exports = { getStaff, getStaffMember, createStaff, updateStaff, deleteStaff };
