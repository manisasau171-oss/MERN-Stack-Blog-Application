import PropTypes from 'prop-types'

// The values sent to the backend stay "createdAt", "updatedAt", "ascending" and "descending";
// only the text shown to the reader is friendlier.
const FIELD_LABELS = { createdAt: 'Date created', updatedAt: 'Last updated' }

export function PostSorting({
  fields = [],
  value,
  onChange,
  orderValue,
  onOrderChange,
}) {
  const isDateField = value in FIELD_LABELS
  return (
    <div className='sorting'>
      <div className='field'>
        <label className='field__label' htmlFor='sortBy'>
          Sort by
        </label>
        <select
          className='select'
          name='sortBy'
          id='sortBy'
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {fields.map((field) => (
            <option key={field} value={field}>
              {FIELD_LABELS[field] ?? field}
            </option>
          ))}
        </select>
      </div>
      <div className='field'>
        <label className='field__label' htmlFor='sortOrder'>
          Order
        </label>
        <select
          className='select'
          name='sortOrder'
          id='sortOrder'
          value={orderValue}
          onChange={(e) => onOrderChange(e.target.value)}
        >
          <option value={'descending'}>{isDateField ? 'Newest first' : 'Descending'}</option>
          <option value={'ascending'}>{isDateField ? 'Oldest first' : 'Ascending'}</option>
        </select>
      </div>
    </div>
  )
}
PostSorting.propTypes = {
  fields: PropTypes.arrayOf(PropTypes.string).isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  orderValue: PropTypes.string.isRequired,
  onOrderChange: PropTypes.func.isRequired,
}
