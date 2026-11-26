import { useEffect, useState } from 'react';
import { api } from '../services/api';
import Alert from '../components/Alert';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

const today = new Date().toISOString().slice(0, 10);

const EMPTY_FORM = {
  reservation_id: '',
  amount: '',
  payment_method: 'Cash',
  payment_date: today
};

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [message, setMessage] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const params = new URLSearchParams();
        if (search) params.append('search', search);

        const [paymentData, summaryData] = await Promise.all([
          api.get(`/payments?${params.toString()}`),
          api.get('/payments/summary')
        ]);

        if (!ignore) {
          setPayments(paymentData);
          setSummary(summaryData);
        }
      } catch (err) {
        if (!ignore) setMessage({ type: 'danger', text: err.message });
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [search, reload]);

  const openReservations = summary.filter(
    (row) => Number(row.pending_amount) > 0 && row.status !== 'Cancelled'
  );
  const selected = summary.find(
    (row) => String(row.reservation_id) === String(form.reservation_id)
  );

  function openAdd() {
    setForm(EMPTY_FORM);
    setShowModal(true);
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      const data = await api.post('/payments', {
        reservation_id: Number(form.reservation_id),
        amount: Number(form.amount),
        payment_method: form.payment_method,
        payment_date: form.payment_date
      });

      setMessage({
        type: 'success',
        text: `Payment recorded. Pending balance: ₹${Number(data.pending_after).toLocaleString(
          'en-IN'
        )}`
      });
      setShowModal(false);
      setReload((value) => value + 1);
    } catch (err) {
      setMessage({ type: 'danger', text: err.message });
    }
  }

  async function handleDelete(payment) {
    if (!window.confirm(`Delete payment PAY-${payment.payment_id}?`)) return;

    try {
      await api.delete(`/payments/${payment.payment_id}`);
      setMessage({ type: 'success', text: 'Payment deleted successfully' });
      setReload((value) => value + 1);
    } catch (err) {
      setMessage({ type: 'danger', text: err.message });
    }
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <h2>Payments</h2>
          <p>Record payments and track pending balances</p>
        </div>
        <button className="btn btn-gold" onClick={openAdd}>
          <i className="bi bi-plus-lg me-1"></i>Add Payment
        </button>
      </div>

      <Alert message={message} onClose={() => setMessage(null)} />

      <div className="toolbar">
        <div className="search-box">
          <i className="bi bi-search"></i>
          <input
            className="form-control"
            placeholder="Search by customer, room or method"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card-panel mb-4">
        <div className="panel-heading">
          <h3>Reservation Balances</h3>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>#</th>
                <th>Customer</th>
                <th>Room</th>
                <th>Total</th>
                <th>Paid</th>
                <th>Pending</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {summary.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center py-4 text-muted">
                    No reservations found
                  </td>
                </tr>
              )}
              {summary.map((row) => (
                <tr key={row.reservation_id}>
                  <td>#{row.reservation_id}</td>
                  <td className="fw-semibold">{row.customer_name}</td>
                  <td>{row.room_number}</td>
                  <td>₹{Number(row.total_amount).toLocaleString('en-IN')}</td>
                  <td>₹{Number(row.paid_amount).toLocaleString('en-IN')}</td>
                  <td className="fw-semibold text-danger">
                    ₹{Number(row.pending_amount).toLocaleString('en-IN')}
                  </td>
                  <td>
                    <StatusBadge status={row.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card-panel">
        <div className="panel-heading">
          <h3>Payment History</h3>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Receipt No.</th>
                <th>Customer</th>
                <th>Room</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Date</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center py-4 text-muted">
                    No payments recorded
                  </td>
                </tr>
              )}
              {payments.map((payment) => (
                <tr key={payment.payment_id}>
                  <td>PAY-{payment.payment_id}</td>
                  <td className="fw-semibold">{payment.customer_name}</td>
                  <td>{payment.room_number}</td>
                  <td>₹{Number(payment.amount).toLocaleString('en-IN')}</td>
                  <td>{payment.payment_method}</td>
                  <td>{payment.payment_date}</td>
                  <td className="text-end">
                    <button
                      className="btn btn-sm btn-outline-secondary me-1"
                      onClick={() => setReceipt(payment)}
                      title="View receipt"
                    >
                      <i className="bi bi-receipt"></i>
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(payment)}
                      title="Delete payment"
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
        <Modal title="Add Payment" onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Reservation</label>
              <select
                className="form-select"
                name="reservation_id"
                value={form.reservation_id}
                onChange={handleChange}
                required
              >
                <option value="">Select a reservation</option>
                {openReservations.map((row) => (
                  <option key={row.reservation_id} value={row.reservation_id}>
                    #{row.reservation_id} — {row.customer_name} — Room {row.room_number} (Pending ₹
                    {Number(row.pending_amount).toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
              {openReservations.length === 0 && (
                <small className="text-muted d-block mt-2">
                  All reservations are fully paid.
                </small>
              )}
            </div>

            {selected && (
              <div className="payment-summary-box">
                <div>
                  <span>Total</span>
                  <strong>₹{Number(selected.total_amount).toLocaleString('en-IN')}</strong>
                </div>
                <div>
                  <span>Paid</span>
                  <strong>₹{Number(selected.paid_amount).toLocaleString('en-IN')}</strong>
                </div>
                <div>
                  <span>Pending</span>
                  <strong>₹{Number(selected.pending_amount).toLocaleString('en-IN')}</strong>
                </div>
              </div>
            )}

            <div className="row g-3">
              <div className="col-sm-6">
                <label className="form-label">Amount (₹)</label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  max={selected ? Number(selected.pending_amount) : undefined}
                  className="form-control"
                  name="amount"
                  value={form.amount}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-sm-6">
                <label className="form-label">Payment Method</label>
                <select
                  className="form-select"
                  name="payment_method"
                  value={form.payment_method}
                  onChange={handleChange}
                >
                  <option>Cash</option>
                  <option>Card</option>
                  <option>UPI</option>
                </select>
              </div>
              <div className="col-sm-6">
                <label className="form-label">Payment Date</label>
                <input
                  type="date"
                  className="form-control"
                  name="payment_date"
                  value={form.payment_date}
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
                Save Payment
              </button>
            </div>
          </form>
        </Modal>
      )}

      {receipt && (
        <Modal title="Payment Receipt" onClose={() => setReceipt(null)}>
          <div className="receipt-print">
            <div className="receipt">
              <div className="text-center">
                <h2>Grand Stay</h2>
                <p className="text-muted">123 Ocean Avenue, Pune · +91 20 4000 5000</p>
              </div>
              <hr />
              <div className="receipt-row">
                <span>Receipt No.</span>
                <strong>PAY-{receipt.payment_id}</strong>
              </div>
              <div className="receipt-row">
                <span>Date</span>
                <span>{receipt.payment_date}</span>
              </div>
              <div className="receipt-row">
                <span>Customer</span>
                <span>{receipt.customer_name}</span>
              </div>
              <div className="receipt-row">
                <span>Room</span>
                <span>{receipt.room_number}</span>
              </div>
              <div className="receipt-row">
                <span>Reservation</span>
                <span>#{receipt.reservation_id}</span>
              </div>
              <div className="receipt-row">
                <span>Method</span>
                <span>{receipt.payment_method}</span>
              </div>
              <hr />
              <div className="receipt-row receipt-total">
                <span>Amount Paid</span>
                <span>₹{Number(receipt.amount).toLocaleString('en-IN')}</span>
              </div>
              <div className="receipt-row">
                <span>Reservation Total</span>
                <span>₹{Number(receipt.total_amount).toLocaleString('en-IN')}</span>
              </div>
              <div className="receipt-row">
                <span>Balance Pending</span>
                <span>₹{Number(receipt.pending_amount).toLocaleString('en-IN')}</span>
              </div>
              <hr />
              <p className="text-center text-muted mb-0">Thank you for staying with us!</p>
            </div>
          </div>

          <div className="receipt-actions no-print">
            <button className="btn btn-light" onClick={() => setReceipt(null)}>
              Close
            </button>
            <button className="btn btn-gold" onClick={() => window.print()}>
              <i className="bi bi-printer me-1"></i>Print Receipt
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
