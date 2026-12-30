import './Button.css'

type Props = { variant?: 'primary' | 'ghost'; disabled?: boolean; onClick?: () => void; children: React.ReactNode }

/** The main action of a screen. */
export function Button({ variant = 'primary', ...rest }: Props) {
  return <button type="button" className={`button button--${variant}`} {...rest} />
}
