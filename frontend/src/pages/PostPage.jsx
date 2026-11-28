import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import PropTypes from 'prop-types'
import { getPost } from '../api/posts.js'
import { ArticleBody } from '../components/ArticleBody.jsx'
import { CoverArt } from '../components/CoverArt.jsx'
import { ChevronLeftIcon } from '../components/Icons.jsx'
import { StateNotice } from '../components/StateNotice.jsx'
import { formatDate, initials, readingTime } from '../lib/format.js'
import { hrefs } from '../lib/router.js'

const MINUTE = 60 * 1000

function BackLink() {
  return (
    <a className='back-link' href={hrefs.home}>
      <ChevronLeftIcon width={18} height={18} />
      All posts
    </a>
  )
}

export function PostPage({ id }) {
  const postQuery = useQuery({
    queryKey: ['posts', 'detail', id],
    queryFn: () => getPost(id),
    retry: (failureCount, error) => error.status !== 404 && failureCount < 2,
  })
  const post = postQuery.data

  useEffect(() => {
    document.title = post?.title ? `${post.title} | BlogSpace` : 'BlogSpace'
  }, [post?.title])

  if (postQuery.isLoading) {
    return (
      <div className='container article article--loading' aria-busy='true'>
        <div className='skeleton skeleton--line skeleton--short' />
        <div className='skeleton skeleton--heading' />
        <div className='skeleton skeleton--cover' />
        <div className='skeleton skeleton--line' />
        <div className='skeleton skeleton--line' />
      </div>
    )
  }

  if (postQuery.isError) {
    const notFound = postQuery.error.status === 404
    return (
      <div className='container container--narrow page-state'>
        <BackLink />
        <StateNotice
          tone='error'
          title={notFound ? 'This post doesn’t exist' : 'Couldn’t load this post'}
          actions={
            notFound ? (
              <a className='btn btn--primary' href={hrefs.home}>
                See all posts
              </a>
            ) : (
              <button type='button' className='btn btn--primary' onClick={() => postQuery.refetch()}>
                Try again
              </button>
            )
          }
        >
          {notFound
            ? 'It may have been removed, or the link is incorrect.'
            : `${postQuery.error.message}. Check your connection and that the backend is running.`}
        </StateNotice>
      </div>
    )
  }

  const created = formatDate(post.createdAt)
  const updated = formatDate(post.updatedAt)
  const wasEdited =
    post.createdAt && post.updatedAt && new Date(post.updatedAt) - new Date(post.createdAt) > MINUTE
  const minutes = readingTime(post.contents ?? '')
  const tags = post.tags ?? []

  return (
    <article className='container article'>
      <div className='article__back'>
        <BackLink />
      </div>

      <header className='article__head'>
        <h1 className='article__title'>{post.title}</h1>
      </header>

      <aside className='article__aside' aria-label='About this post'>
        {post.author ? (
          <p className='byline byline--large'>
            <span className='avatar avatar--large' aria-hidden='true'>
              {initials(post.author)}
            </span>
            <span className='byline__name'>{post.author}</span>
          </p>
        ) : null}
        <dl className='facts'>
          {created ? (
            <div>
              <dt>Published</dt>
              <dd>
                <time dateTime={post.createdAt}>{created}</time>
              </dd>
            </div>
          ) : null}
          {wasEdited && updated ? (
            <div>
              <dt>Updated</dt>
              <dd>
                <time dateTime={post.updatedAt}>{updated}</time>
              </dd>
            </div>
          ) : null}
          {minutes ? (
            <div>
              <dt>Reading time</dt>
              <dd>{minutes} min</dd>
            </div>
          ) : null}
        </dl>
        {tags.length > 0 ? (
          <ul className='chips'>
            {tags.map((tag) => (
              <li key={tag}>
                <span className='chip'>{tag}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </aside>

      <div className='article__cover'>
        <CoverArt seed={post._id ?? post.title} />
      </div>

      <div className='article__body'>
        <ArticleBody contents={post.contents ?? ''} />
      </div>
    </article>
  )
}

PostPage.propTypes = { id: PropTypes.string.isRequired }

export default PostPage
