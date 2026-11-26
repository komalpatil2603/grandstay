export default function Alert({ message, onClose }) {
  if (!message || !message.text) return null;

  return (
    <div
      className={`alert alert-${message.type} d-flex justify-content-between align-items-center`}
      role="alert"
    >
      <span>{message.text}</span>
      <button type="button" className="btn-close" onClick={onClose} aria-label="Close"></button>
    </div>
  );
}
