import './Dialog.css'

type Props = { open: boolean; size: number; title: string; onDismiss: () => void; children: React.ReactNode }

export function Dialog({ open, size, title, onDismiss, children }: Props) {
  if (!open) return null
  return (
    <div className="dialog" style={{ '--dialog-width': `${size}px` } as React.CSSProperties}>
      <h2>{title}</h2>
      {children}
      <div className="dialog-close" onClick={onDismiss}>×</div>
    </div>
  )
}
