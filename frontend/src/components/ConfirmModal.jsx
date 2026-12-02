export default function ConfirmModal({
  show,
  title,
  message,
  confirmText = "Delete",
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!show) return null;

  return (
    <>
      <div className="modal d-block" tabIndex="-1" role="dialog" aria-modal="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title text-danger">
                <i className="fa-solid fa-triangle-exclamation me-2" />
                {title}
              </h5>
              <button type="button" className="btn-close" aria-label="Close" onClick={onCancel} />
            </div>
            <div className="modal-body">{message}</div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={onCancel} disabled={loading}>
                <i className="fa-solid fa-xmark me-1" /> Cancel
              </button>
              <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
                {loading ? (
                  <span className="spinner-border spinner-border-sm me-1" />
                ) : (
                  <i className="fa-solid fa-trash me-1" />
                )}
                {confirmText}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop show" />
    </>
  );
}