import { useCallback, useState, useRef, useMemo, Suspense } from 'react'
import { ModalContext } from './modal.context'
import type { Modal, ModalConfig, ModalSize } from './modal.type'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'

const SIZE_CLASS: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  default: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  full: 'max-w-[95vw]',
}

export function ModalProvider({ children }: { children: ReactNode }) {
  const [modals, setModals] = useState<Modal[]>([])
  const idRef = useRef(0)

  const openModal = useCallback((config: ModalConfig): string => {
    const id = `modal-${++idRef.current}`
    setModals((prev) => [...prev, { ...config, id }])
    return id
  }, [])

  const closeModal = useCallback((id: string) => {
    setModals((prev) => prev.filter((m) => m.id !== id))
  }, [])

  const closeTopModal = useCallback(() => {
    setModals((prev) => prev.slice(0, -1))
  }, [])

  const closeAllModals = useCallback(() => {
    setModals([])
  }, [])

  const ctx = useMemo(
    () => ({ openModal, closeModal, closeTopModal, closeAllModals }),
    [openModal, closeModal, closeTopModal, closeAllModals],
  )

  return (
    <ModalContext.Provider value={ctx}>
      {children}
      <Suspense
        fallback={
          <div className="fixed inset-0 z-69000 flex flex-col items-center justify-center bg-black/25">
            <Spinner className="size-24 text-primary" />
            <h1>Memuat Data...</h1>
          </div>
        }
      >
        {modals.map((modal, i) => (
          <ModalRenderer
            key={modal.id}
            modal={modal}
            zIndex={1000 + i}
            onClose={() => closeModal(modal.id)}
          />
        ))}
      </Suspense>
    </ModalContext.Provider>
  )
}

function ModalRenderer({
  modal,
  zIndex,
  onClose,
}: {
  modal: Modal
  zIndex: number
  onClose: () => void
}) {
  const {
    title,
    description,
    content,
    footer,
    size = 'default',
    showClose = true,
    closeOnOverlay = true,
    closeOnEscape = true,
    onConfirm,
    onCancel,
    confirmText = 'Konfirmasi',
    cancelText = 'Batal',
    confirmVariant = 'default',
  } = modal

  const handleOpenChange = (open: boolean) => {
    if (!open && closeOnOverlay) onClose()
  }

  const handleEscapeKeyDown = (e: KeyboardEvent) => {
    if (!closeOnEscape) e.preventDefault()
  }

  const handleConfirm = () => {
    onConfirm?.()
    onClose()
  }

  const handleCancel = () => {
    onCancel?.()
    onClose()
  }

  // Show footer when: custom footer provided, or confirm/cancel callbacks exist
  // Hide footer when: footer is explicitly null
  const hasConfirmCancel = !!(onConfirm || onCancel)
  const showFooter = footer !== null && (!!footer || hasConfirmCancel)

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent
        className={`${SIZE_CLASS[size]} bg-card`}
        style={{ zIndex }}
        onEscapeKeyDown={handleEscapeKeyDown}
        showCloseButton={false} // hide default close button
      >
        {(title || description) && (
          <DialogHeader>
            {title && <DialogTitle className="text-lg">{title}</DialogTitle>}
            {description && (
              <DialogDescription>{description}</DialogDescription>
            )}
          </DialogHeader>
        )}

        {/* Custom close button, always works */}
        {showClose && (
          <button
            type="button"
            aria-label="Close"
            className="absolute top-4 right-4 z-10 rounded-full p-2 hover:bg-muted transition"
            onClick={onClose}
          >
            <span className="sr-only">Close</span>
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              stroke="currentColor"
              fill="none"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}

        {content && <div className="py-1">{content}</div>}

        {showFooter && (
          <DialogFooter>
            {footer || (
              <>
                <Button variant="outline" onClick={handleCancel}>
                  {cancelText}
                </Button>
                <Button variant={confirmVariant} onClick={handleConfirm}>
                  {confirmText}
                </Button>
              </>
            )}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}
