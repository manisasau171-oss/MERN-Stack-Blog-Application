import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { createPost } from '../api/posts.js'
import { parseTags, wordCount } from '../lib/format.js'
import { hrefs } from '../lib/router.js'
import { CheckIcon } from './Icons.jsx'

export function CreatePost() {
    const [title, setTitle] = useState('')
    const [author, setAuthor] = useState('')
    const [contents, setContents] = useState('')
    const [tagsText, setTagsText] = useState('')
    const [touched, setTouched] = useState(false)
    const [submitted, setSubmitted] = useState(false)
    const titleRef = useRef(null)

    const queryClient = useQueryClient()

    const createPostMutation = useMutation({
        mutationFn: () => {
            const tags = parseTags(tagsText)
            return createPost({
                title: title.trim(),
                author: author.trim(),
                contents,
                ...(tags.length > 0 ? { tags } : {}),
            })
        },

        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['posts'] })
            setTitle('')
            setAuthor('')
            setContents('')
            setTagsText('')
            setTouched(false)
            setSubmitted(false)
        },
    })

    const titleError =
        (touched || submitted) && !title.trim() ? 'Add a title to publish this post.' : ''
    const words = wordCount(contents)

    const handleSubmit = (e) => {
        e.preventDefault()
        setSubmitted(true)
        if (!title.trim()) {
            titleRef.current?.focus()
            return
        }
        createPostMutation.mutate()
    }

    if (createPostMutation.isSuccess) {
        const published = createPostMutation.data
        return (
            <div className='success' role='status'>
                <span className='success__icon'>
                    <CheckIcon />
                </span>
                <h2 className='success__title'>Post published</h2>
                <p className='success__text'>
                    {published?.title ? `“${published.title}” is now live.` : 'Your post is now live.'}
                </p>
                <div className='success__actions'>
                    {published?._id ? (
                        <a className='btn btn--primary' href={hrefs.post(published._id)}>
                            Read post
                        </a>
                    ) : (
                        <a className='btn btn--primary' href={hrefs.home}>
                            See all posts
                        </a>
                    )}
                    <button
                        type='button'
                        className='btn btn--ghost'
                        onClick={() => createPostMutation.reset()}
                    >
                        Write another
                    </button>
                </div>
            </div>
        )
    }

    return (
        <form className='form' onSubmit={handleSubmit} noValidate>
            <fieldset className='form__fields' disabled={createPostMutation.isPending}>
                <div className='field'>
                    <label className='field__label' htmlFor='create-title'>
                        Title <span className='field__required'>(required)</span>
                    </label>
                    <input
                        ref={titleRef}
                        className='input input--title'
                        type='text'
                        name='create-title'
                        id='create-title'
                        value={title}
                        placeholder='Give your post a title'
                        aria-invalid={titleError ? true : undefined}
                        aria-describedby={titleError ? 'create-title-error' : undefined}
                        onChange={(e) => setTitle(e.target.value)}
                        onBlur={() => setTouched(true)}
                    />
                    {titleError ? (
                        <p className='field__error' id='create-title-error'>
                            {titleError}
                        </p>
                    ) : null}
                </div>

                <div className='form__row'>
                    <div className='field'>
                        <label className='field__label' htmlFor='create-author'>
                            Author
                        </label>
                        <input
                            className='input'
                            type='text'
                            name='create-author'
                            id='create-author'
                            value={author}
                            placeholder='Your name'
                            autoComplete='name'
                            onChange={(e) => setAuthor(e.target.value)}
                        />
                    </div>

                    <div className='field'>
                        <label className='field__label' htmlFor='create-tags'>
                            Tags
                        </label>
                        <input
                            className='input'
                            type='text'
                            name='create-tags'
                            id='create-tags'
                            value={tagsText}
                            placeholder='e.g. design, notes'
                            aria-describedby='create-tags-hint'
                            onChange={(e) => setTagsText(e.target.value)}
                        />
                        <p className='field__hint' id='create-tags-hint'>
                            Optional. Separate tags with commas.
                        </p>
                    </div>
                </div>

                <div className='field'>
                    <label className='field__label' htmlFor='create-contents'>
                        Content
                    </label>
                    <textarea
                        className='input input--area'
                        name='create-contents'
                        id='create-contents'
                        value={contents}
                        placeholder='Start writing…'
                        aria-describedby='create-contents-hint'
                        onChange={(e) => setContents(e.target.value)}
                    />
                    <div className='field__foot'>
                        <p className='field__hint' id='create-contents-hint'>
                            A blank line starts a new paragraph. Start a line with ## for a heading, - for a list
                            item or &gt; for a quote.
                        </p>
                        <p className='counter'>
                            {words} {words === 1 ? 'word' : 'words'}
                        </p>
                    </div>
                </div>
            </fieldset>

            {createPostMutation.isError ? (
                <div className='form__error' role='alert'>
                    <strong>Your post wasn’t published.</strong> {createPostMutation.error.message}. Check your
                    connection and that the backend is running, then publish again. Your text is still here.
                </div>
            ) : null}

            <div className='form__actions'>
                <button
                    type='submit'
                    className='btn btn--primary'
                    disabled={createPostMutation.isPending}
                >
                    {createPostMutation.isPending ? (
                        <>
                            <span className='spinner' aria-hidden='true' />
                            Publishing…
                        </>
                    ) : (
                        'Publish post'
                    )}
                </button>
                <a className='btn btn--ghost' href={hrefs.home}>
                    Cancel
                </a>
            </div>
        </form>
    )
}
