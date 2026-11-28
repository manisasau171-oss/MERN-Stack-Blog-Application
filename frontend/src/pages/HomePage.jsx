import { keepPreviousData, useQuery } from '@tanstack/react-query'
import PropTypes from 'prop-types'
import { getPosts } from '../api/posts.js'
import { Post } from '../components/Post.jsx'
import { PostFilter } from '../components/PostFilter.jsx'
import { PostList, PostListSkeleton } from '../components/PostList.jsx'
import { PostSorting } from '../components/PostSorting.jsx'
import { CoverArt } from '../components/CoverArt.jsx'
import { StateNotice } from '../components/StateNotice.jsx'
import { hrefs } from '../lib/router.js'

function matchesSearch(post, term) {
  const haystack = [post.title, post.author, post.contents, ...(post.tags ?? [])]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return haystack.includes(term)
}

export function HomePage({
  search,
  onSearchChange,
  author,
  onAuthorChange,
  sortBy,
  onSortByChange,
  sortOrder,
  onSortOrderChange,
}) {
  // Same query as before: the author filter and sorting are still applied by the backend.
  const postsQuery = useQuery({
    queryKey: ['posts', { author, sortBy, sortOrder }],
    queryFn: () => getPosts({ author, sortBy, sortOrder }),
    placeholderData: keepPreviousData,
  })

  const term = search.trim().toLowerCase()
  const posts = postsQuery.data ?? []
  const visiblePosts = term ? posts.filter((post) => matchesSearch(post, term)) : posts
  const isFiltering = Boolean(term || author.trim())
  const featured = !isFiltering && visiblePosts.length > 0 ? visiblePosts[0] : null
  const gridPosts = featured ? visiblePosts.slice(1) : visiblePosts

  const scrollToPosts = () => {
    document.getElementById('posts')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const clearFilters = () => {
    onSearchChange('')
    onAuthorChange('')
  }

  return (
    <>
      <section className='hero'>
        <div className='container hero__inner'>
          <div className='hero__copy'>
            <h1 className='hero__title'>Stories worth sharing. Ideas worth reading.</h1>
            <p className='hero__lede'>
              Welcome to BlogSpace — a cozy place for notes, stories and ideas. Explore stories, search by title or
              author, or share something of your own.
            </p>
            <div className='hero__actions'>
              <a className='btn btn--primary' href={hrefs.write}>
                Create a post
              </a>
              <button type='button' className='btn btn--ghost' onClick={scrollToPosts}>
                Explore stories
              </button>
            </div>
          </div>
          <div className='hero__art' aria-hidden='true'>
            <CoverArt seed='marginalia-hero' />
          </div>
        </div>
      </section>

      {featured ? (
        <section className='container section' aria-label='Featured post'>
          <Post {...featured} variant='featured' />
        </section>
      ) : null}

      <section className='container section' id='posts' aria-labelledby='posts-heading'>
        <div className='section__head'>
          <h2 className='section__title' id='posts-heading'>
            {isFiltering ? 'Results' : 'All posts'}
          </h2>
          {postsQuery.isSuccess ? (
            <p className='section__count' aria-live='polite'>
              {visiblePosts.length} {visiblePosts.length === 1 ? 'post' : 'posts'}
              {postsQuery.isFetching ? ', updating…' : ''}
            </p>
          ) : null}
        </div>

        <div className='toolbar'>
          <PostFilter
            field='author'
            value={author}
            onChange={(value) => onAuthorChange(value)}
            hint='Matches the exact author name.'
          />
          <PostSorting
            fields={['createdAt', 'updatedAt']}
            value={sortBy}
            onChange={(value) => onSortByChange(value)}
            orderValue={sortOrder}
            onOrderChange={(orderValue) => onSortOrderChange(orderValue)}
          />
        </div>

        {term ? (
          <p className='search-note'>
            Showing posts that mention “{search.trim()}”.{' '}
            <button type='button' className='link-button' onClick={() => onSearchChange('')}>
              Clear search
            </button>
          </p>
        ) : null}

        {postsQuery.isLoading && <PostListSkeleton />}

        {postsQuery.isError && (
          <StateNotice
            tone='error'
            title='Couldn’t load posts'
            actions={
              <button type='button' className='btn btn--primary' onClick={() => postsQuery.refetch()}>
                Try again
              </button>
            }
          >
            {postsQuery.error.message}. Check your connection and that the backend is running.
          </StateNotice>
        )}

        {postsQuery.isSuccess && visiblePosts.length === 0 && (
          <StateNotice
            title={isFiltering ? 'No posts match' : 'No posts yet'}
            actions={
              isFiltering ? (
                <button type='button' className='btn btn--ghost' onClick={clearFilters}>
                  Clear search and filter
                </button>
              ) : (
                <a className='btn btn--primary' href={hrefs.write}>
                  Write the first post
                </a>
              )
            }
          >
            {isFiltering
              ? 'Try a different word, or clear the search and author filter.'
              : 'Posts you publish will show up here.'}
          </StateNotice>
        )}

        {postsQuery.isSuccess && gridPosts.length > 0 && (
          <div className='posts-wrap' data-stale={postsQuery.isPlaceholderData}>
            <PostList posts={gridPosts} />
          </div>
        )}
      </section>
    </>
  )
}

HomePage.propTypes = {
  search: PropTypes.string.isRequired,
  onSearchChange: PropTypes.func.isRequired,
  author: PropTypes.string.isRequired,
  onAuthorChange: PropTypes.func.isRequired,
  sortBy: PropTypes.string.isRequired,
  onSortByChange: PropTypes.func.isRequired,
  sortOrder: PropTypes.string.isRequired,
  onSortOrderChange: PropTypes.func.isRequired,
}

export default HomePage
