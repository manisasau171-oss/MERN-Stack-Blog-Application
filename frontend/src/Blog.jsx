import { useEffect, useRef, useState } from 'react'
import { SiteHeader } from './components/SiteHeader.jsx'
import { SiteFooter } from './components/SiteFooter.jsx'
import { StateNotice } from './components/StateNotice.jsx'
import { HomePage } from './pages/HomePage.jsx'
import { PostPage } from './pages/PostPage.jsx'
import { WritePage } from './pages/WritePage.jsx'
import { hrefs, navigate, useRoute } from './lib/router.js'

const PAGE_TITLES = {
    home: 'BlogSpace | Stories worth sharing',
    write: 'Write a post | BlogSpace',
    notfound: 'Page not found | BlogSpace',
}

export function Blog() {
    // Filter, sort and search state lives here so it survives opening a post and coming back.
    const [author, setAuthor] = useState('')
    const [sortBy, setSortBy] = useState('createdAt')
    const [sortOrder, setSortOrder] = useState('descending')
    const [search, setSearch] = useState('')

    const route = useRoute()
    const mainRef = useRef(null)
    const isFirstRender = useRef(true)

    // On every page change: back to the top, move keyboard focus to the new page, update the tab title.
    useEffect(() => {
        window.scrollTo(0, 0)
        if (isFirstRender.current) {
            isFirstRender.current = false
        } else {
            mainRef.current?.focus({ preventScroll: true })
        }
        if (route.name !== 'post') document.title = PAGE_TITLES[route.name]
    }, [route.key, route.name])

    const handleSearchChange = (value) => {
        setSearch(value)
        if (route.name !== 'home') navigate(hrefs.home)
    }

    let page
    if (route.name === 'post') {
        page = <PostPage id={route.id} key={route.id} />
    } else if (route.name === 'write') {
        page = <WritePage />
    } else if (route.name === 'home') {
        page = (
            <HomePage
                search={search}
                onSearchChange={setSearch}
                author={author}
                onAuthorChange={setAuthor}
                sortBy={sortBy}
                onSortByChange={setSortBy}
                sortOrder={sortOrder}
                onSortOrderChange={setSortOrder}
            />
        )
    } else {
        page = (
            <div className='container container--narrow page-state'>
                <StateNotice
                    tone='error'
                    title='Page not found'
                    actions={
                        <a className='btn btn--primary' href={hrefs.home}>
                            See all posts
                        </a>
                    }
                >
                    This address doesn’t lead anywhere on BlogSpace.
                </StateNotice>
            </div>
        )
    }

    return (
        <div className='app'>
            <a className='skip-link' href='#main' onClick={(e) => { e.preventDefault(); mainRef.current?.focus() }}>
                Skip to content
            </a>
            <SiteHeader route={route} search={search} onSearchChange={handleSearchChange} />
            <main id='main' className='app__main' ref={mainRef} tabIndex={-1}>
                {page}
            </main>
            <SiteFooter />
        </div>
    )
}

export default Blog
