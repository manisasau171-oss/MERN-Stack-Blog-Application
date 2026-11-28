
import PropTypes from 'prop-types'

export function CoverArt({ seed }) {
  return (
    <img
      className="cover-art"
      src="/hero-illustration.png"
      alt={`Blogging workspace illustration for ${seed}`}
      loading="lazy"
    />
  )
}

CoverArt.propTypes = {
  seed: PropTypes.string.isRequired,
}

export default CoverArt
