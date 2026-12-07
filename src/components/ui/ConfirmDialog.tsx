import { AlertTriangle } from 'lucide-react'
import { Modal } from './Modal'

interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: 'danger' | 'primary'
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onCancel} title={title} maxWidthClass="md:max-w-md">
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-2xl bg-saffron-100/70 p-3.5 text-sm text-cocoa-950">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-berry-600" />
          <p className="leading-relaxed">{message}</p>
        </div>

        <div className="flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl bg-ivory-200 px-4 py-2.5 text-xs font-bold text-cocoa-800 hover:bg-ivory-300"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm()
              onCancel()
            }}
            className={`rounded-xl px-5 py-2.5 text-xs font-extrabold text-white transition ${
              tone === 'danger'
                ? 'bg-berry-600 hover:bg-berry-700'
                : 'bg-cocoa-950 hover:bg-cocoa-800'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  )
}
