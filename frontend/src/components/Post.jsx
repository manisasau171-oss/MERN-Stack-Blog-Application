import PropTypes from 'prop-types'
import { formatDate, initials, makeExcerpt, readingTime } from '../lib/format.js'
import { hrefs } from '../lib/router.js'
import { CoverArt } from './CoverArt.jsx'

// One post as a card ("card") or as the large featured block ("featured").
export function Post({ _id, title, contents, author, tags = [], createdAt, variant = 'card' }) {
  const Heading = variant === 'featured' ? 'h2' : 'h3'
  const excerpt = makeExcerpt(contents ?? '', variant === 'featured' ? 240 : 150)
  const minutes = readingTime(contents ?? '')
  const date = formatDate(createdAt)
  const visibleTags = tags.slice(0, variant === 'featured' ? 4 : 2)

  return (
    <article className={`post post--${variant}`}>
      <div className='post__cover'>
        <CoverArt seed={_id ?? title} />
      </div>

      <div className='post__body'>
        {variant === 'featured' || visibleTags.length > 0 ? (
          <ul className='chips'>
            {variant === 'featured' ? (
              <li>
                <span className='chip chip--label'>Featured</span>
              </li>
            ) : null}
            {visibleTags.map((tag) => (
              <li key={tag}>
                <span className='chip'>{tag}</span>
              </li>
            ))}
          </ul>
        ) : null}

        <Heading className='post__title'>
          <a className='post__link' href={hrefs.post(_id)}>
            {title}
          </a>
        </Heading>

        {excerpt ? <p className='post__excerpt'>{excerpt}</p> : null}

        <div className='post__meta'>
          {author ? (
            <span className='byline'>
              <span className='avatar' aria-hidden='true'>
                {initials(author)}
              </span>
              <span className='byline__name'>{author}</span>
            </span>
          ) : null}
          {date ? <time dateTime={createdAt}>{date}</time> : null}
          {minutes ? <span>{minutes} min read</span> : null}
        </div>
      </div>
    </article>
  )
}

Post.propTypes = {
  _id: PropTypes.string,
  title: PropTypes.string.isRequired,
  contents: PropTypes.string,
  author: PropTypes.string,
  tags: PropTypes.arrayOf(PropTypes.string),
  createdAt: PropTypes.string,
  variant: PropTypes.oneOf(['card', 'featured']),
}

export default Post
