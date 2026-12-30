import './LinkButton.css'

type Props = { kind?: 'main' | 'quiet'; isDisabled?: boolean; href: string; label: string }

export const LinkButton = ({ kind = 'main', isDisabled, href, label }: Props) =>
  <a className={`link-button link-button--${kind}`} aria-disabled={isDisabled} href={href}>{label}</a>
