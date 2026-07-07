import Modal from './Modal'
import Button from './Button'
import Icon from './Icon'

/**
 * Confirmation dialog for destructive/irreversible actions (delete expense,
 * delete category, restore backup). Built on Modal.
 *
 * `tone` drives the accent + confirm button style: 'danger' (default) for
 * deletes, 'brand' for neutral confirmations.
 */
export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  loading = false,
}) {
  const accent =
    tone === 'danger'
      ? 'bg-red-50 text-danger dark:bg-red-500/10'
      : 'bg-brand-50 text-brand-600 dark:bg-brand-500/10'

  return (
    <Modal open={open} onClose={onClose} size="sm">
      <div className="text-center sm:text-left sm:flex sm:gap-4">
        <span className={`inline-grid place-items-center w-12 h-12 rounded-2xl shrink-0 mx-auto sm:mx-0 ${accent}`}>
          <Icon name={tone === 'danger' ? 'AlertTriangle' : 'Info'} size={24} />
        </span>
        <div className="mt-3 sm:mt-0">
          <h2 className="text-lg font-semibold">{title}</h2>
          {message && <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{message}</p>}
        </div>
      </div>

      <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
        <Button variant="outline" onClick={onClose} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button
          variant={tone === 'danger' ? 'danger' : 'primary'}
          onClick={onConfirm}
          loading={loading}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
