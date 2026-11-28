import PropTypes from 'prop-types'
import { Post } from './Post.jsx'

export function PostList({ posts = [] }) {
  const renderedPosts = []

  for (const post of posts) {
    renderedPosts.push(<Post {...post} key={post._id} />)
  }

  return <div className='post-grid'>{renderedPosts}</div>
}

PostList.propTypes = {
  posts: PropTypes.arrayOf(PropTypes.shape(Post.propTypes)).isRequired,
}

// Placeholder cards with the same dimensions as real ones while the posts load.
export function PostListSkeleton({ count = 6 }) {
  return (
    <div className='post-grid' aria-hidden='true'>
      {Array.from({ length: count }, (_, index) => (
        <div className='skeleton-card' key={index}>
          <div className='skeleton skeleton--cover' />
          <div className='skeleton skeleton--line skeleton--short' />
          <div className='skeleton skeleton--line' />
          <div className='skeleton skeleton--line' />
        </div>
      ))}
    </div>
  )
}

PostListSkeleton.propTypes = { count: PropTypes.number }
