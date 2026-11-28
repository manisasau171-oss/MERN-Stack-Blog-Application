const base = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
}

export const SearchIcon = (props) => (
  <svg {...base} {...props}>
    <circle cx='11' cy='11' r='6.5' />
    <path d='m16 16 4.5 4.5' />
  </svg>
)

export const MenuIcon = (props) => (
  <svg {...base} {...props}>
    <path d='M4 7h16M4 12h16M4 17h16' />
  </svg>
)

export const CloseIcon = (props) => (
  <svg {...base} {...props}>
    <path d='m6 6 12 12M18 6 6 18' />
  </svg>
)

export const ChevronLeftIcon = (props) => (
  <svg {...base} {...props}>
    <path d='m14.5 6-6 6 6 6' />
  </svg>
)

export const CheckIcon = (props) => (
  <svg {...base} {...props}>
    <path d='m5 12.5 4.5 4.5L19 7.5' />
  </svg>
)
