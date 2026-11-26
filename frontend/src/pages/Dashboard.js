import { useEffect, useState } from 'react';
import { api } from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const data = await api.get('/dashboard/stats');
        if (!ignore) setStats(data);
      } catch (err) {
        if (!ignore) setError(err.message);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, []);

  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  if (!stats) {
    return <div className="text-muted">Loading dashboard...</div>;
  }

  const cards = [
    { label: 'Total Rooms', value: stats.totalRooms, icon: 'bi-door-closed', tone: 'navy' },
    { label: 'Available Rooms', value: stats.availableRooms, icon: 'bi-check-circle', tone: 'green' },
    { label: 'Occupied Rooms', value: stats.occupiedRooms, icon: 'bi-person-workspace', tone: 'gold' },
    { label: 'Total Customers', value: stats.totalCustomers, icon: 'bi-people', tone: 'navy' },
    { label: 'Total Reservations', value: stats.totalReservations, icon: 'bi-calendar-check', tone: 'gold' },
    {
      label: 'Total Revenue',
      value: `₹${Number(stats.totalRevenue).toLocaleString('en-IN')}`,
      icon: 'bi-cash-stack',
      tone: 'green'
    }
  ];

  return (
    <div>
      <div className="page-heading">
        <div>
          <h2>Dashboard</h2>
          <p>Overview of your hotel's current performance</p>
        </div>
      </div>

      <div className="row g-3">
        {cards.map((card) => (
          <div className="col-12 col-sm-6 col-xl-4" key={card.label}>
            <div className="stat-card">
              <div className={`stat-icon ${card.tone}`}>
                <i className={`bi ${card.icon}`}></i>
              </div>
              <div>
                <p className="stat-label">{card.label}</p>
                <h3 className="stat-value">{card.value}</h3>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card-panel mt-4">
        <div className="panel-heading">
          <h3>Recent Bookings</h3>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>#</th>
                <th>Customer</th>
                <th>Room</th>
                <th>Check-In</th>
                <th>Check-Out</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentBookings.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center text-muted py-4">
                    No bookings yet
                  </td>
                </tr>
              )}
              {stats.recentBookings.map((booking) => (
                <tr key={booking.reservation_id}>
                  <td>#{booking.reservation_id}</td>
                  <td>{booking.customer_name}</td>
                  <td>{booking.room_number}</td>
                  <td>{booking.check_in_date}</td>
                  <td>{booking.check_out_date}</td>
                  <td>₹{Number(booking.total_amount).toLocaleString('en-IN')}</td>
                  <td>
                    <StatusBadge status={booking.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
