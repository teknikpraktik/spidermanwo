import { useEffect, useRef } from 'react'

type ConfirmDialogProps = {
  title: string
  body?: string
  confirmLabel: string
  cancelLabel: string
  tone?: 'default' | 'danger'
  onConfirm: () => void
  onCancel: () => void
}

/**
 * Modal confirmation used for the two destructive actions in the app: ending a
 * workout and clearing history. Focus starts on the cancel action so a stray
 * Enter never destroys anything.
 */
export function ConfirmDialog({
  title,
  body,
  confirmLabel,
  cancelLabel,
  tone = 'default',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    cancelRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel()
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onCancel])

  return (
    <div className="dialog-layer" role="presentation">
      <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dialog-title">
        <h2 className="dialog__title display" id="dialog-title">
          {title}
        </h2>
        {body ? <p className="dialog__body">{body}</p> : null}
        <div className="dialog__actions">
          <button type="button" className="btn btn--ghost" onClick={onCancel} ref={cancelRef}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={tone === 'danger' ? 'btn btn--danger' : 'btn btn--solid'}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
