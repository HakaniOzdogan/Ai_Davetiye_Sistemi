'use client'

// §5.6 — Bildirim / Toast: sağ alt köşe, 4s, slide-in animasyon
import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'

type ToastType = 'success' | 'warning' | 'error' | 'info'

interface Toast {
  id: string
  type: ToastType
  message: string
}

interface ToastContextValue {
  toast: (type: ToastType, message: string) => void
  success: (message: string) => void
  warning: (message: string) => void
  error: (message: string) => void
  info: (message: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const TOAST_STYLES: Record<ToastType, { bg: string; border: string; icon: string }> = {
  success: { bg: 'bg-success-light', border: 'border-l-4 border-l-success-DEFAULT', icon: '✓' },
  warning: { bg: 'bg-warning-light', border: 'border-l-4 border-l-warning-DEFAULT', icon: '⚠' },
  error:   { bg: 'bg-error-light',   border: 'border-l-4 border-l-error-DEFAULT',   icon: '✕' },
  info:    { bg: 'bg-info-light',    border: 'border-l-4 border-l-info-DEFAULT',     icon: 'ℹ' },
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const addToast = useCallback((type: ToastType, message: string) => {
    const id = Math.random().toString(36).slice(2)
    setToasts((prev) => [...prev, { id, type, message }])
    if (type !== 'error') {
      setTimeout(() => removeToast(id), 4000)
    }
  }, [removeToast])

  const value: ToastContextValue = {
    toast: addToast,
    success: (m) => addToast('success', m),
    warning: (m) => addToast('warning', m),
    error:   (m) => addToast('error', m),
    info:    (m) => addToast('info', m),
  }

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* §5.6 — Konum: sağ alt, 24px kenar */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => {
          const style = TOAST_STYLES[t.type]
          return (
            <div
              key={t.id}
              className={[
                'animate-slide-in pointer-events-auto',
                'flex items-start gap-3 min-w-[280px] max-w-sm',
                'rounded-lg px-4 py-3.5 shadow-card',
                'font-body text-body-sm text-primary',
                style.bg, style.border,
              ].join(' ')}
            >
              <span className="text-[16px] shrink-0 mt-0.5">{style.icon}</span>
              <span className="flex-1 text-primary">{t.message}</span>
              <button
                onClick={() => removeToast(t.id)}
                className="shrink-0 text-muted hover:text-body transition-colors"
              >
                ✕
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast — ToastProvider içinde kullanılmalı')
  return ctx
}
