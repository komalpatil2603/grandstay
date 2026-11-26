import { useEffect, useState } from 'react';
import { api } from '../services/api';
import Alert from '../components/Alert';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

const EMPTY_FORM = {
  room_number: '',
  room_type: 'Single',
  price_per_night: '',
  capacity: '',
  status: 'Available'
};

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [message, setMessage] = useState(null);
  const [reload, setReload] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    async function load() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (typeFilter) params.append('type', typeFilter);
        if (statusFilter) params.append('status', statusFilter);

        const data = await api.get(`/rooms?${params.toString()}`);
        if (!ignore) setRooms(data);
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
  }, [search, typeFilter, statusFilter, reload]);

  function openAdd() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  }

  function openEdit(room) {
    setEditing(room);
    setForm({
      room_number: room.room_number,
      room_type: room.room_type,
      price_per_night: room.price_per_night,
      capacity: room.capacity,
      status: room.status
    });
    setShowModal(true);
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const payload = {
      room_number: form.room_number,
      room_type: form.room_type,
      price_per_night: Number(form.price_per_night),
      capacity: Number(form.capacity),
      status: form.status
    };

    try {
      if (editing) {
        await api.put(`/rooms/${editing.room_id}`, payload);
        setMessage({ type: 'success', text: 'Room updated successfully' });
      } else {
        await api.post('/rooms', payload);
        setMessage({ type: 'success', text: 'Room added successfully' });
      }
      setShowModal(false);
      setReload((value) => value + 1);
    } catch (err) {
      setMessage({ type: 'danger', text: err.message });
    }
  }

  async function handleDelete(room) {
    if (!window.confirm(`Delete room ${room.room_number}?`)) return;

    try {
      await api.delete(`/rooms/${room.room_id}`);
      setMessage({ type: 'success', text: 'Room deleted successfully' });
      setReload((value) => value + 1);
    } catch (err) {
      setMessage({ type: 'danger', text: err.message });
    }
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <h2>Rooms</h2>
          <p>Add, edit and manage all hotel rooms</p>
        </div>
        <button className="btn btn-gold" onClick={openAdd}>
          <i className="bi bi-plus-lg me-1"></i>Add Room
        </button>
      </div>

      <Alert message={message} onClose={() => setMessage(null)} />

      <div className="toolbar">
        <div className="search-box">
          <i className="bi bi-search"></i>
          <input
            className="form-control"
            placeholder="Search by room number or type"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="form-select"
          style={{ maxWidth: 170 }}
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="">All Types</option>
          <option>Single</option>
          <option>Double</option>
          <option>Deluxe</option>
          <option>Suite</option>
        </select>
        <select
          className="form-select"
          style={{ maxWidth: 170 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Status</option>
          <option>Available</option>
          <option>Occupied</option>
          <option>Maintenance</option>
        </select>
      </div>

      <div className="card-panel">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Room No.</th>
                <th>Type</th>
                <th>Price / Night</th>
                <th>Capacity</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan="7" className="text-center py-4 text-muted">
                    Loading rooms...
                  </td>
                </tr>
              )}
              {!loading && rooms.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center py-4 text-muted">
                    No rooms found
                  </td>
                </tr>
              )}
              {!loading &&
                rooms.map((room) => (
                  <tr key={room.room_id}>
                    <td>{room.room_id}</td>
                    <td className="fw-semibold">{room.room_number}</td>
                    <td>{room.room_type}</td>
                    <td>₹{Number(room.price_per_night).toLocaleString('en-IN')}</td>
                    <td>
                      {room.capacity} guest{room.capacity > 1 ? 's' : ''}
                    </td>
                    <td>
                      <StatusBadge status={room.status} />
                    </td>
                    <td className="text-end">
                      <button
                        className="btn btn-sm btn-outline-secondary me-1"
                        onClick={() => openEdit(room)}
                        title="Edit room"
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(room)}
                        title="Delete room"
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <Modal title={editing ? 'Edit Room' : 'Add Room'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-sm-6">
                <label className="form-label">Room Number</label>
                <input
                  className="form-control"
                  name="room_number"
                  value={form.room_number}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-sm-6">
                <label className="form-label">Room Type</label>
                <select
                  className="form-select"
                  name="room_type"
                  value={form.room_type}
                  onChange={handleChange}
                >
                  <option>Single</option>
                  <option>Double</option>
                  <option>Deluxe</option>
                  <option>Suite</option>
                </select>
              </div>
              <div className="col-sm-6">
                <label className="form-label">Price Per Night (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="form-control"
                  name="price_per_night"
                  value={form.price_per_night}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-sm-6">
                <label className="form-label">Capacity</label>
                <input
                  type="number"
                  min="1"
                  className="form-control"
                  name="capacity"
                  value={form.capacity}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-12">
                <label className="form-label">Status</label>
                <select
                  className="form-select"
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option>Available</option>
                  <option>Occupied</option>
                  <option>Maintenance</option>
                </select>
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <button type="button" className="btn btn-light" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-gold">
                {editing ? 'Update Room' : 'Add Room'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
