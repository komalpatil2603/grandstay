export default function Modal({ title, children, onClose }) {
  return (
    <div className="modal-backdrop-custom">
      <div className="modal-box">
        <div className="modal-header-custom">
          <h5>{title}</h5>
          <button type="button" className="btn-close" onClick={onClose} aria-label="Close"></button>
        </div>
        <div className="modal-body-custom">{children}</div>
      </div>
    </div>
  );
}
