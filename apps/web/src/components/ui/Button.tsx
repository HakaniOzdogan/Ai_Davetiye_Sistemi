'use client'

import { type ButtonHTMLAttributes, forwardRef } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
}

// §5.1 — Birincil / İkincil / Hayalet buton
const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    'bg-gold-500 text-krem-50 border-transparent hover:bg-gold-400 active:bg-gold-600 disabled:opacity-50',
  secondary:
    'bg-transparent text-gold-700 border border-gold-300 hover:bg-gold-100 active:bg-gold-200 disabled:opacity-50',
  ghost:
    'bg-transparent text-kahve-500 border border-bej-300 hover:bg-bej-100 active:bg-bej-200 disabled:opacity-50',
}

const SIZE_CLASSES: Record<Size, string> = {
  sm: 'h-8 px-3 text-caption gap-1.5',
  md: 'h-10 px-5 text-body gap-2',
  lg: 'h-12 px-6 text-body-lg gap-2',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading = false, children, className = '', disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={[
          'inline-flex items-center justify-center font-body font-medium rounded-md',
          'transition-colors duration-150 cursor-pointer select-none',
          'disabled:cursor-not-allowed',
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          className,
        ].join(' ')}
        {...props}
      >
        {loading ? (
          <>
            <svg className="animate-spin h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
            </svg>
            <span>Yükleniyor…</span>
          </>
        ) : children}
      </button>
    )
  }
)
Button.displayName = 'Button'
