import PropTypes from 'prop-types'

// One component for error and empty states: say what happened, then offer the next step.
export function StateNotice({ tone = 'empty', title, children, actions }) {
  return (
    <div className={`notice notice--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <h2 className='notice__title'>{title}</h2>
      {children ? <p className='notice__text'>{children}</p> : null}
      {actions ? <div className='notice__actions'>{actions}</div> : null}
    </div>
  )
}

StateNotice.propTypes = {
  tone: PropTypes.oneOf(['empty', 'error']),
  title: PropTypes.string.isRequired,
  children: PropTypes.node,
  actions: PropTypes.node,
}

export default StateNotice
