const pool = require('../config/db');

async function getStats(req, res) {
  try {
    const [[roomStats]] = await pool.query(`
      SELECT
        COUNT(*) AS totalRooms,
        SUM(status = 'Available') AS availableRooms,
        SUM(status = 'Occupied') AS occupiedRooms,
        SUM(status = 'Maintenance') AS maintenanceRooms
      FROM Rooms
    `);

    const [[customerStats]] = await pool.query('SELECT COUNT(*) AS totalCustomers FROM Customers');
    const [[reservationStats]] = await pool.query('SELECT COUNT(*) AS totalReservations FROM Reservations');
    const [[revenueStats]] = await pool.query('SELECT IFNULL(SUM(amount), 0) AS totalRevenue FROM Payments');

    const [recentBookings] = await pool.query(`
      SELECT
        r.reservation_id,
        c.full_name AS customer_name,
        rm.room_number,
        r.check_in_date,
        r.check_out_date,
        r.total_amount,
        r.status
      FROM Reservations r
      JOIN Customers c ON r.customer_id = c.customer_id
      JOIN Rooms rm ON r.room_id = rm.room_id
      ORDER BY r.reservation_id DESC
      LIMIT 5
    `);

    res.json({
      totalRooms: Number(roomStats.totalRooms || 0),
      availableRooms: Number(roomStats.availableRooms || 0),
      occupiedRooms: Number(roomStats.occupiedRooms || 0),
      maintenanceRooms: Number(roomStats.maintenanceRooms || 0),
      totalCustomers: Number(customerStats.totalCustomers || 0),
      totalReservations: Number(reservationStats.totalReservations || 0),
      totalRevenue: Number(revenueStats.totalRevenue || 0),
      recentBookings
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load dashboard statistics' });
  }
}

module.exports = { getStats };
