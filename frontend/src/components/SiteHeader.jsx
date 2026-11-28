import { useState } from 'react'
import PropTypes from 'prop-types'
import { hrefs } from '../lib/router.js'
import { Logo } from './Logo.jsx'
import { CloseIcon, MenuIcon, SearchIcon } from './Icons.jsx'

export function SiteHeader({ route, search, onSearchChange }) {
  // The menu is "open" only for the route it was opened on, so it closes by itself after navigating.
  const [openAt, setOpenAt] = useState(null)
  const open = openAt === route.key

  return (
    <header className='site-header'>
      <div className='container site-header__bar'>
        <a className='brand' href={hrefs.home} aria-label='BlogSpace, home'>
          <Logo />
          <span className='brand__name'>BlogSpace</span>
        </a>

        <button
          type='button'
          className='menu-toggle'
          aria-expanded={open}
          aria-controls='site-menu'
          onClick={() => setOpenAt(open ? null : route.key)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
          <span className='visually-hidden'>{open ? 'Close menu' : 'Open menu'}</span>
        </button>

        <div id='site-menu' className='site-menu' data-open={open}>
          <nav className='site-nav' aria-label='Primary'>
            <a
              className='nav-link'
              href={hrefs.home}
              aria-current={route.name === 'home' ? 'page' : undefined}
            >
              Home
            </a>
            <a
              className='nav-link nav-link--cta'
              href={hrefs.write}
              aria-current={route.name === 'write' ? 'page' : undefined}
            >
              Write
            </a>
          </nav>

          <form className='search' role='search' onSubmit={(e) => e.preventDefault()}>
            <SearchIcon className='search__icon' />
            <label className='visually-hidden' htmlFor='site-search'>
              Search posts
            </label>
            <input
              id='site-search'
              className='search__input'
              type='search'
              placeholder='Search title, text, author'
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              autoComplete='off'
            />
          </form>
        </div>
      </div>
    </header>
  )
}

SiteHeader.propTypes = {
  route: PropTypes.shape({ name: PropTypes.string.isRequired, key: PropTypes.string.isRequired }).isRequired,
  search: PropTypes.string.isRequired,
  onSearchChange: PropTypes.func.isRequired,
}

export default SiteHeader
