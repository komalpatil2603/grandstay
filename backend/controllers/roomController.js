const pool = require('../config/db');

const ROOM_TYPES = ['Single', 'Double', 'Deluxe', 'Suite'];
const ROOM_STATUSES = ['Available', 'Occupied', 'Maintenance'];

async function getRooms(req, res) {
  try {
    const { search, type, status } = req.query;
    let sql = 'SELECT * FROM Rooms WHERE 1 = 1';
    const params = [];

    if (search) {
      sql += ' AND (room_number LIKE ? OR room_type LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (type) {
      sql += ' AND room_type = ?';
      params.push(type);
    }
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }

    sql += ' ORDER BY room_number ASC';

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load rooms' });
  }
}

async function getRoom(req, res) {
  try {
    const [rows] = await pool.query('SELECT * FROM Rooms WHERE room_id = ?', [req.params.id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Room not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load room' });
  }
}

function validateRoom(body) {
  const roomNumber = String(body.room_number || '').trim();
  const price = Number(body.price_per_night);
  const capacity = parseInt(body.capacity, 10);
  const status = body.status || 'Available';

  if (!roomNumber) return 'Room number is required';
  if (!ROOM_TYPES.includes(body.room_type)) return 'Room type must be Single, Double, Deluxe or Suite';
  if (isNaN(price) || price < 0) return 'Price per night must be a positive number';
  if (!Number.isInteger(capacity) || capacity <= 0) return 'Capacity must be a positive whole number';
  if (!ROOM_STATUSES.includes(status)) return 'Status must be Available, Occupied or Maintenance';

  return null;
}

async function createRoom(req, res) {
  try {
    const error = validateRoom(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const { room_type } = req.body;
    const room_number = String(req.body.room_number).trim();
    const price_per_night = Number(req.body.price_per_night);
    const capacity = parseInt(req.body.capacity, 10);
    const status = req.body.status || 'Available';

    const [result] = await pool.query(
      'INSERT INTO Rooms (room_number, room_type, price_per_night, capacity, status) VALUES (?, ?, ?, ?, ?)',
      [room_number, room_type, price_per_night, capacity, status]
    );

    res.status(201).json({ message: 'Room added successfully', room_id: result.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'A room with this room number already exists' });
    }
    console.error(err);
    res.status(500).json({ message: 'Could not add room' });
  }
}

async function updateRoom(req, res) {
  try {
    const [existing] = await pool.query('SELECT room_id FROM Rooms WHERE room_id = ?', [req.params.id]);

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const error = validateRoom(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const room_number = String(req.body.room_number).trim();
    const { room_type } = req.body;
    const price_per_night = Number(req.body.price_per_night);
    const capacity = parseInt(req.body.capacity, 10);
    const status = req.body.status || 'Available';

    await pool.query(
      'UPDATE Rooms SET room_number = ?, room_type = ?, price_per_night = ?, capacity = ?, status = ? WHERE room_id = ?',
      [room_number, room_type, price_per_night, capacity, status, req.params.id]
    );

    res.json({ message: 'Room updated successfully' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'A room with this room number already exists' });
    }
    console.error(err);
    res.status(500).json({ message: 'Could not update room' });
  }
}

async function deleteRoom(req, res) {
  try {
    const [existing] = await pool.query('SELECT room_id FROM Rooms WHERE room_id = ?', [req.params.id]);

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const [[active]] = await pool.query(
      "SELECT COUNT(*) AS count FROM Reservations WHERE room_id = ? AND status IN ('Confirmed', 'Checked-In')",
      [req.params.id]
    );

    if (active.count > 0) {
      return res.status(400).json({ message: 'Cannot delete a room with active reservations' });
    }

    await pool.query('DELETE FROM Rooms WHERE room_id = ?', [req.params.id]);
    res.json({ message: 'Room deleted successfully' });
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({ message: 'Cannot delete this room because it has past reservation records' });
    }
    console.error(err);
    res.status(500).json({ message: 'Could not delete room' });
  }
}

module.exports = { getRooms, getRoom, createRoom, updateRoom, deleteRoom };
