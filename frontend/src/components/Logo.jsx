// BlogSpace logo: simple globe mark styled to match the cream/navy/coral theme.
export function Logo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox='0 0 32 32' aria-hidden='true' focusable='false'>
      <circle cx='16' cy='16' r='14' fill='none' stroke='#f2d58a' strokeWidth='1.8' />
      <ellipse cx='16' cy='16' rx='6.2' ry='14' fill='none' stroke='#f2d58a' strokeWidth='1.5' />
      <path d='M3 16h26M5.5 9h21M5.5 23h21' stroke='#f2d58a' strokeWidth='1.3' strokeLinecap='round' />
    </svg>
  )
}
export default Logo
