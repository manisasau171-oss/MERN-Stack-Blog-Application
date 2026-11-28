import PropTypes from 'prop-types'

export function PostFilter({ field, value, onChange, hint }) {
  const label = field.charAt(0).toUpperCase() + field.slice(1)
  return (
    <div className='field'>
      <label className='field__label' htmlFor={`filter-${field}`}>
        {label}
      </label>
      <input
        className='input'
        type='text'
        name={`filter-${field}`}
        id={`filter-${field}`}
        value={value}
        placeholder={`Filter by ${field}`}
        aria-describedby={hint ? `filter-${field}-hint` : undefined}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint ? (
        <p className='field__hint' id={`filter-${field}-hint`}>
          {hint}
        </p>
      ) : null}
    </div>
  )
}
PostFilter.propTypes = {
  field: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  hint: PropTypes.string,
}
