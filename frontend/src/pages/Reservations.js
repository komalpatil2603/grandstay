import { useEffect, useState } from 'react';
import { api } from '../services/api';
import Alert from '../components/Alert';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

const EMPTY_FORM = {
  customer_id: '',
  room_id: '',
  check_in_date: '',
  check_out_date: ''
};

export default function Reservations() {
  const [reservations, setReservations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [message, setMessage] = useState(null);
  const [reload, setReload] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/customers').then(setCustomers).catch((err) => {
      setMessage({ type: 'danger', text: err.message });
    });
    api.get('/rooms').then(setRooms).catch((err) => {
      setMessage({ type: 'danger', text: err.message });
    });
  }, [reload]);

  useEffect(() => {
    let ignore = false;

    async function load() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (statusFilter) params.append('status', statusFilter);

        const data = await api.get(`/reservations?${params.toString()}`);
        if (!ignore) setReservations(data);
      } catch (err) {
        if (!ignore) setMessage({ type: 'danger', text: err.message });
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [search, statusFilter, reload]);

  const selectedRoom = rooms.find((room) => String(room.room_id) === String(form.room_id));
  let nights = 0;
  if (form.check_in_date && form.check_out_date) {
    const difference =
      (new Date(form.check_out_date) - new Date(form.check_in_date)) / (1000 * 60 * 60 * 24);
    if (difference > 0) nights = Math.round(difference);
  }
  const previewTotal =
    selectedRoom && nights > 0 ? nights * Number(selectedRoom.price_per_night) : 0;

  function openAdd() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  }

  function openEdit(reservation) {
    setEditing(reservation);
    setForm({
      customer_id: reservation.customer_id,
      room_id: reservation.room_id,
      check_in_date: reservation.check_in_date,
      check_out_date: reservation.check_out_date
    });
    setShowModal(true);
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const payload = {
      customer_id: Number(form.customer_id),
      room_id: Number(form.room_id),
      check_in_date: form.check_in_date,
      check_out_date: form.check_out_date
    };

    try {
      if (editing) {
        await api.put(`/reservations/${editing.reservation_id}`, payload);
        setMessage({ type: 'success', text: 'Reservation updated successfully' });
      } else {
        const data = await api.post('/reservations', payload);
        setMessage({
          type: 'success',
          text: `Reservation created. Total amount: ₹${Number(data.total_amount).toLocaleString(
            'en-IN'
          )}`
        });
      }
      setShowModal(false);
      setReload((value) => value + 1);
    } catch (err) {
      setMessage({ type: 'danger', text: err.message });
    }
  }

  async function changeStatus(reservation, action) {
    const labels = {
      checkin: 'Check in this customer?',
      checkout: 'Check out this customer?',
      cancel: 'Cancel this reservation?'
    };

    if (!window.confirm(labels[action])) return;

    try {
      if (action === 'cancel') {
        await api.delete(`/reservations/${reservation.reservation_id}`);
      } else {
        await api.put(`/reservations/${reservation.reservation_id}/${action}`);
      }
      setMessage({ type: 'success', text: 'Reservation updated successfully' });
      setReload((value) => value + 1);
    } catch (err) {
      setMessage({ type: 'danger', text: err.message });
    }
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <h2>Reservations</h2>
          <p>Create and manage room bookings</p>
        </div>
        <button className="btn btn-gold" onClick={openAdd}>
          <i className="bi bi-plus-lg me-1"></i>New Reservation
        </button>
      </div>

      <Alert message={message} onClose={() => setMessage(null)} />

      <div className="toolbar">
        <div className="search-box">
          <i className="bi bi-search"></i>
          <input
            className="form-control"
            placeholder="Search by customer, email or room"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="form-select"
          style={{ maxWidth: 190 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Status</option>
          <option>Confirmed</option>
          <option>Checked-In</option>
          <option>Checked-Out</option>
          <option>Cancelled</option>
        </select>
      </div>

      <div className="card-panel">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>#</th>
                <th>Customer</th>
                <th>Room</th>
                <th>Check-In</th>
                <th>Check-Out</th>
                <th>Total</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan="8" className="text-center py-4 text-muted">
                    Loading reservations...
                  </td>
                </tr>
              )}
              {!loading && reservations.length === 0 && (
                <tr>
                  <td colSpan="8" className="text-center py-4 text-muted">
                    No reservations found
                  </td>
                </tr>
              )}
              {!loading &&
                reservations.map((reservation) => (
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
                      {reservation.status === 'Confirmed' && (
                        <>
                          <button
                            className="btn btn-sm btn-outline-secondary me-1"
                            onClick={() => openEdit(reservation)}
                            title="Edit reservation"
                          >
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button
                            className="btn btn-sm btn-outline-primary me-1"
                            onClick={() => changeStatus(reservation, 'checkin')}
                            title="Check in"
                          >
                            <i className="bi bi-box-arrow-in-right"></i>
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => changeStatus(reservation, 'cancel')}
                            title="Cancel reservation"
                          >
                            <i className="bi bi-x-circle"></i>
                          </button>
                        </>
                      )}
                      {reservation.status === 'Checked-In' && (
                        <button
                          className="btn btn-sm btn-outline-success"
                          onClick={() => changeStatus(reservation, 'checkout')}
                          title="Check out"
                        >
                          <i className="bi bi-box-arrow-right"></i>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <Modal
          title={editing ? 'Edit Reservation' : 'New Reservation'}
          onClose={() => setShowModal(false)}
        >
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label">Customer</label>
                <select
                  className="form-select"
                  name="customer_id"
                  value={form.customer_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a customer</option>
                  {customers.map((customer) => (
                    <option key={customer.customer_id} value={customer.customer_id}>
                      {customer.full_name} ({customer.phone})
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-12">
                <label className="form-label">Room</label>
                <select
                  className="form-select"
                  name="room_id"
                  value={form.room_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a room</option>
                  {rooms.map((room) => (
                    <option key={room.room_id} value={room.room_id}>
                      {room.room_number} — {room.room_type} (₹
                      {Number(room.price_per_night).toLocaleString('en-IN')}/night)
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-sm-6">
                <label className="form-label">Check-In Date</label>
                <input
                  type="date"
                  className="form-control"
                  name="check_in_date"
                  value={form.check_in_date}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-sm-6">
                <label className="form-label">Check-Out Date</label>
                <input
                  type="date"
                  className="form-control"
                  name="check_out_date"
                  value={form.check_out_date}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-12">
                <div className="reservation-preview">
                  <div>
                    <span>Nights</span>
                    <strong>{nights}</strong>
                  </div>
                  <div>
                    <span>Estimated Total</span>
                    <strong>₹{previewTotal.toLocaleString('en-IN')}</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <button type="button" className="btn btn-light" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-gold">
                {editing ? 'Update Reservation' : 'Create Reservation'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
