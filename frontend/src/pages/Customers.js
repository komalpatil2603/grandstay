import { useEffect, useState } from 'react';
import { api } from '../services/api';
import Alert from '../components/Alert';
import Modal from '../components/Modal';

const EMPTY_FORM = { full_name: '', email: '', phone: '', address: '' };

export default function Customers() {
  const [customers, setCustomers] = useState([]);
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

        const data = await api.get(`/customers?${params.toString()}`);
        if (!ignore) setCustomers(data);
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

  function openEdit(customer) {
    setEditing(customer);
    setForm({
      full_name: customer.full_name,
      email: customer.email,
      phone: customer.phone,
      address: customer.address || ''
    });
    setShowModal(true);
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      if (editing) {
        await api.put(`/customers/${editing.customer_id}`, form);
        setMessage({ type: 'success', text: 'Customer updated successfully' });
      } else {
        await api.post('/customers', form);
        setMessage({ type: 'success', text: 'Customer added successfully' });
      }
      setShowModal(false);
      setReload((value) => value + 1);
    } catch (err) {
      setMessage({ type: 'danger', text: err.message });
    }
  }

  async function handleDelete(customer) {
    if (!window.confirm(`Delete customer ${customer.full_name}?`)) return;

    try {
      await api.delete(`/customers/${customer.customer_id}`);
      setMessage({ type: 'success', text: 'Customer deleted successfully' });
      setReload((value) => value + 1);
    } catch (err) {
      setMessage({ type: 'danger', text: err.message });
    }
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <h2>Customers</h2>
          <p>Keep guest contact details up to date</p>
        </div>
        <button className="btn btn-gold" onClick={openAdd}>
          <i className="bi bi-plus-lg me-1"></i>Add Customer
        </button>
      </div>

      <Alert message={message} onClose={() => setMessage(null)} />

      <div className="toolbar">
        <div className="search-box">
          <i className="bi bi-search"></i>
          <input
            className="form-control"
            placeholder="Search by name, email or phone"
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
                <th>Full Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Address</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-muted">
                    Loading customers...
                  </td>
                </tr>
              )}
              {!loading && customers.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-muted">
                    No customers found
                  </td>
                </tr>
              )}
              {!loading &&
                customers.map((customer) => (
                  <tr key={customer.customer_id}>
                    <td>{customer.customer_id}</td>
                    <td className="fw-semibold">{customer.full_name}</td>
                    <td>{customer.email}</td>
                    <td>{customer.phone}</td>
                    <td>{customer.address || '—'}</td>
                    <td className="text-end">
                      <button
                        className="btn btn-sm btn-outline-secondary me-1"
                        onClick={() => openEdit(customer)}
                        title="Edit customer"
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(customer)}
                        title="Delete customer"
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
          title={editing ? 'Edit Customer' : 'Add Customer'}
          onClose={() => setShowModal(false)}
        >
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label">Full Name</label>
                <input
                  className="form-control"
                  name="full_name"
                  value={form.full_name}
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
              <div className="col-12">
                <label className="form-label">Address</label>
                <textarea
                  className="form-control"
                  name="address"
                  rows="2"
                  value={form.address}
                  onChange={handleChange}
                ></textarea>
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <button type="button" className="btn btn-light" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-gold">
                {editing ? 'Update Customer' : 'Add Customer'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
