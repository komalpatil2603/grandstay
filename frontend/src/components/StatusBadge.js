const COLORS = {
  Available: 'success',
  Occupied: 'warning',
  Maintenance: 'secondary',
  Confirmed: 'info',
  'Checked-In': 'primary',
  'Checked-Out': 'success',
  Cancelled: 'danger',
  Paid: 'success',
  Pending: 'warning'
};

export default function StatusBadge({ status }) {
  const color = COLORS[status] || 'secondary';

  return (
    <span className={`badge status-badge bg-${color}-subtle text-${color}-emphasis`}>
      {status}
    </span>
  );
}
