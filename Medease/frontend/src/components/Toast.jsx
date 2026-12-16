import { FiCheckCircle, FiAlertCircle, FiX } from 'react-icons/fi'

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type || 'success'}`}>
          {t.type === 'error' ? (
            <FiAlertCircle size={18} />
          ) : (
            <FiCheckCircle size={18} />
          )}
          <span className="toast-msg">{t.message}</span>
          <button
            type="button"
            className="toast-close"
            onClick={() => onDismiss(t.id)}
            aria-label="Dismiss notification"
          >
            <FiX size={15} />
          </button>
        </div>
      ))}
    </div>
  )
}
