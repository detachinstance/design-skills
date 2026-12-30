import './Notice.css'

type Props = { tone?: 'warning'; closable?: boolean; onClose?: () => void; children: React.ReactNode }

/** A message that stays on the page until it is closed. */
export function Notice({ closable, onClose, children }: Props) {
  return <div className="notice">{children}{closable && <button aria-label="Close" onClick={onClose}>×</button>}</div>
}
