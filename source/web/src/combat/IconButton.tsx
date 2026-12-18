import type { ComponentProps } from 'react'

const paths = {
  undo: 'M9 4 3 10l6 6M4 10h10a7 7 0 0 1 7 7v3',
  add: 'M12 4v16M4 12h16',
  remove: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  play: 'M7 4l13 8-13 8z',
  pause: 'M7 4h3v16H7z M14 4h3v16h-3z',
  reset: 'M4 4v6h6M4 10a8 8 0 1 1 1 7',
  clear: 'M3 5h17M3 10h12M3 15h6M14 14l7 7m0-7-7 7',
}

type Props = Omit<ComponentProps<'button'>, 'children'> & { icon: keyof typeof paths; label: string }

export function IconButton({ icon, label, type = 'button', className = 'combat-button', ...props }: Props) {
  return <button {...props} type={type} className={className + ' icon-button'} aria-label={label} title={label}>
    <svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[icon]} />
    </svg>
  </button>
}
