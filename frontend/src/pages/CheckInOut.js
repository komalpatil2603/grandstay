import { useEffect, useState } from 'react';
import { api } from '../services/api';
import Alert from '../components/Alert';
import StatusBadge from '../components/StatusBadge';

export default function CheckInOut() {
  const [reservations, setReservations] = useState([]);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const data = await api.get('/reservations');
        if (!ignore) setReservations(data);
      } catch (err) {
        if (!ignore) setMessage({ type: 'danger', text: err.message });
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [reload]);

  const term = search.toLowerCase();
  const filtered = reservations.filter(
    (reservation) =>
      reservation.customer_name.toLowerCase().includes(term) ||
      reservation.room_number.toLowerCase().includes(term)
  );
  const readyForCheckIn = filtered.filter((reservation) => reservation.status === 'Confirmed');
  const currentlyInHouse = filtered.filter((reservation) => reservation.status === 'Checked-In');

  async function act(reservation, action) {
    const label = action === 'checkin' ? 'Check in' : 'Check out';
    if (!window.confirm(`${label} ${reservation.customer_name} from room ${reservation.room_number}?`)) {
      return;
    }

    try {
      await api.put(`/reservations/${reservation.reservation_id}/${action}`);
      setMessage({ type: 'success', text: `${label} completed successfully` });
      setReload((value) => value + 1);
    } catch (err) {
      setMessage({ type: 'danger', text: err.message });
    }
  }

  function renderTable(list, action) {
    const buttonLabel = action === 'checkin' ? 'Check In' : 'Check Out';
    const buttonClass = action === 'checkin' ? 'btn-outline-primary' : 'btn-outline-success';
    const icon = action === 'checkin' ? 'bi-box-arrow-in-right' : 'bi-box-arrow-right';

    return (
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
              <th className="text-end">Action</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr>
                <td colSpan="8" className="text-center py-4 text-muted">
                  No reservations in this list
                </td>
              </tr>
            )}
            {list.map((reservation) => (
              <tr key={reservation.reservation_id}>
                <td>#{reservation.reservation_id}</td>
                <td>
                  <div className="fw-semibold">{reservation.customer_name}</div>
                  <small className="text-muted">{reservation.customer_phone}</small>
                </td>
                <td>
                  <div className="fw-semibold">{reservation.room_number}</div>
                  <small className="text-muted">{reservation.room_type}</small>
                </td>
                <td>{reservation.check_in_date}</td>
                <td>{reservation.check_out_date}</td>
                <td>₹{Number(reservation.total_amount).toLocaleString('en-IN')}</td>
                <td>
                  <StatusBadge status={reservation.status} />
                </td>
                <td className="text-end">
                  <button
                    className={`btn btn-sm ${buttonClass}`}
                    onClick={() => act(reservation, action)}
                  >
                    <i className={`bi ${icon} me-1`}></i>
                    {buttonLabel}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <h2>Check-in / Check-out</h2>
          <p>Manage guest arrivals and departures</p>
        </div>
      </div>

      <Alert message={message} onClose={() => setMessage(null)} />

      <div className="toolbar">
        <div className="search-box">
          <i className="bi bi-search"></i>
          <input
            className="form-control"
            placeholder="Search by customer or room"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card-panel mb-4">
        <div className="panel-heading">
          <h3>Ready for Check-in</h3>
          <span className="badge bg-warning-subtle text-warning-emphasis">
            {readyForCheckIn.length} waiting
          </span>
        </div>
        {renderTable(readyForCheckIn, 'checkin')}
      </div>

      <div className="card-panel">
        <div className="panel-heading">
          <h3>Currently Checked-In</h3>
          <span className="badge bg-primary-subtle text-primary-emphasis">
            {currentlyInHouse.length} in-house
          </span>
        </div>
        {renderTable(currentlyInHouse, 'checkout')}
      </div>
    </div>
  );
}
