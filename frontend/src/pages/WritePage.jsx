import { CreatePost } from '../components/CreatePost.jsx'

export function WritePage() {
  return (
    <section className='write container'>
      <div className='write__head'>
        <h1 className='page-title'>Write a post</h1>
        <p className='page-lede'>Add a title, say who wrote it, and start typing. It appears on the home page as soon as you publish.</p>
      </div>
      <CreatePost />
    </section>
  )
}

export default WritePage
