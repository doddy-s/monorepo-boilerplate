import type { ReactNode } from 'react'

export type ModalSize = 'sm' | 'default' | 'lg' | 'xl' | 'full'

export interface ModalConfig {
  title?: string
  description?: string
  content?: ReactNode
  footer?: ReactNode | null
  size?: ModalSize
  showClose?: boolean
  closeOnOverlay?: boolean
  closeOnEscape?: boolean
  onConfirm?: () => void | Promise<void>
  onCancel?: () => void
  confirmText?: string
  cancelText?: string
  confirmVariant?: 'default' | 'destructive'
}

export interface Modal extends ModalConfig {
  id: string
}

export interface ModalContextType {
  openModal: (config: ModalConfig) => string
  closeModal: (id: string) => void
  closeTopModal: () => void
  closeAllModals: () => void
}
