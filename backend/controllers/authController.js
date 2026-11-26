const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { createToken, removeToken } = require('../middleware/auth');

async function login(req, res) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const [rows] = await pool.query('SELECT * FROM Admin WHERE username = ?', [username.trim()]);

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    const admin = rows[0];
    const passwordMatches = await bcrypt.compare(password, admin.password);

    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    const token = createToken(admin.admin_id);

    res.json({
      message: 'Login successful',
      token,
      admin: {
        admin_id: admin.admin_id,
        username: admin.username,
        full_name: admin.full_name
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during login' });
  }
}

async function logout(req, res) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  removeToken(token);
  res.json({ message: 'Logged out successfully' });
}

module.exports = { login, logout };
