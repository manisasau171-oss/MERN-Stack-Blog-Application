import PropTypes from 'prop-types'
import { parseContents } from '../lib/format.js'

// Renders the post text as React elements (never as raw HTML), so post content cannot inject markup.
export function ArticleBody({ contents = '' }) {
  const blocks = parseContents(contents)

  if (blocks.length === 0) {
    return <p className='prose__empty'>This post has no text yet.</p>
  }

  return (
    <div className='prose'>
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'h2':
            return <h2 key={index}>{block.text}</h2>
          case 'h3':
            return <h3 key={index}>{block.text}</h3>
          case 'ul':
            return (
              <ul key={index}>
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex}>{item}</li>
                ))}
              </ul>
            )
          case 'quote':
            return <blockquote key={index}>{block.text}</blockquote>
          default:
            return (
              <p key={index}>
                {block.lines.map((line, lineIndex) => (
                  <span key={lineIndex}>
                    {lineIndex > 0 ? <br /> : null}
                    {line}
                  </span>
                ))}
              </p>
            )
        }
      })}
    </div>
  )
}

ArticleBody.propTypes = { contents: PropTypes.string }

export default ArticleBody
