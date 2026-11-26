import { useEffect, useState } from 'react';
import { api } from '../services/api';
import Alert from '../components/Alert';
import Modal from '../components/Modal';

const EMPTY_FORM = { name: '', email: '', phone: '', role: '', salary: '' };

export default function Staff() {
  const [staff, setStaff] = useState([]);
  const [search, setSearch] = useState('');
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

        const data = await api.get(`/staff?${params.toString()}`);
        if (!ignore) setStaff(data);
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
  }, [search, reload]);

  function openAdd() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  }

  function openEdit(member) {
    setEditing(member);
    setForm({
      name: member.name,
      email: member.email,
      phone: member.phone,
      role: member.role,
      salary: member.salary
    });
    setShowModal(true);
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const payload = {
      name: form.name,
      email: form.email,
      phone: form.phone,
      role: form.role,
      salary: Number(form.salary)
    };

    try {
      if (editing) {
        await api.put(`/staff/${editing.staff_id}`, payload);
        setMessage({ type: 'success', text: 'Staff member updated successfully' });
      } else {
        await api.post('/staff', payload);
        setMessage({ type: 'success', text: 'Staff member added successfully' });
      }
      setShowModal(false);
      setReload((value) => value + 1);
    } catch (err) {
      setMessage({ type: 'danger', text: err.message });
    }
  }

  async function handleDelete(member) {
    if (!window.confirm(`Delete staff member ${member.name}?`)) return;

    try {
      await api.delete(`/staff/${member.staff_id}`);
      setMessage({ type: 'success', text: 'Staff member deleted successfully' });
      setReload((value) => value + 1);
    } catch (err) {
      setMessage({ type: 'danger', text: err.message });
    }
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <h2>Staff</h2>
          <p>Manage hotel employees and their details</p>
        </div>
        <button className="btn btn-gold" onClick={openAdd}>
          <i className="bi bi-plus-lg me-1"></i>Add Staff
        </button>
      </div>

      <Alert message={message} onClose={() => setMessage(null)} />

      <div className="toolbar">
        <div className="search-box">
          <i className="bi bi-search"></i>
          <input
            className="form-control"
            placeholder="Search by name, email or role"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card-panel">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Salary</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan="7" className="text-center py-4 text-muted">
                    Loading staff...
                  </td>
                </tr>
              )}
              {!loading && staff.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center py-4 text-muted">
                    No staff members found
                  </td>
                </tr>
              )}
              {!loading &&
                staff.map((member) => (
                  <tr key={member.staff_id}>
                    <td>{member.staff_id}</td>
                    <td className="fw-semibold">{member.name}</td>
                    <td>{member.email}</td>
                    <td>{member.phone}</td>
                    <td>{member.role}</td>
                    <td>₹{Number(member.salary).toLocaleString('en-IN')}</td>
                    <td className="text-end">
                      <button
                        className="btn btn-sm btn-outline-secondary me-1"
                        onClick={() => openEdit(member)}
                        title="Edit staff member"
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(member)}
                        title="Delete staff member"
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
        <Modal
          title={editing ? 'Edit Staff Member' : 'Add Staff Member'}
          onClose={() => setShowModal(false)}
        >
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label">Name</label>
                <input
                  className="form-control"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-sm-6">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-control"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-sm-6">
                <label className="form-label">Phone Number</label>
                <input
                  className="form-control"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-sm-6">
                <label className="form-label">Role</label>
                <input
                  className="form-control"
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  placeholder="Manager, Receptionist, Chef..."
                  required
                />
              </div>
              <div className="col-sm-6">
                <label className="form-label">Salary (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="form-control"
                  name="salary"
                  value={form.salary}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <button type="button" className="btn btn-light" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-gold">
                {editing ? 'Update Staff' : 'Add Staff'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
