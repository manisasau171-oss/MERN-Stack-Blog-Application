// HTTP-level tests for the REST API (the original tests only covered the service layer).
// They use supertest to call the Express app directly, without starting a network server.
import request from 'supertest'
import mongoose from 'mongoose'
import { describe, expect, test, beforeEach } from '@jest/globals'
import { app } from '../app.js'
import { Post } from '../db/models/post.js'

beforeEach(async () => {
  await Post.deleteMany({})
})

describe('health endpoints', () => {
  test('GET / returns the greeting', async () => {
    const res = await request(app).get('/')
    expect(res.status).toBe(200)
    expect(res.text).toBe('Hello from Express!')
  })

  test('GET /health reports the database as connected', async () => {
    const res = await request(app).get('/health')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: 'ok', database: 'connected' })
  })
})

describe('POST /api/v1/posts', () => {
  test('creates a post and stores it in MongoDB', async () => {
    const res = await request(app)
      .post('/api/v1/posts')
      .send({ title: 'API post', author: 'Student', contents: 'Created via REST' })
    expect(res.status).toBe(200)
    expect(res.body.title).toBe('API post')
    expect(mongoose.Types.ObjectId.isValid(res.body._id)).toBe(true)
    expect(await Post.countDocuments()).toBe(1)
  })

  test('rejects a post without a title', async () => {
    const res = await request(app).post('/api/v1/posts').send({ author: 'Student' })
    expect(res.status).toBe(500)
    expect(await Post.countDocuments()).toBe(0)
  })
})

describe('GET /api/v1/posts', () => {
  beforeEach(async () => {
  await Post.create([
    {
      title: 'A',
      author: 'Alice',
      tags: ['react'],
      createdAt: new Date('2026-01-01T10:00:00.000Z'),
    },
    {
      title: 'B',
      author: 'Bob',
      tags: ['node'],
      createdAt: new Date('2026-01-02T10:00:00.000Z'),
    },
    {
      title: 'C',
      author: 'Alice',
      tags: ['node'],
      createdAt: new Date('2026-01-03T10:00:00.000Z'),
    },
  ])
})

  test('lists all posts, newest first by default', async () => {
    const res = await request(app).get('/api/v1/posts')
    expect(res.status).toBe(200)
    expect(res.body.map((p) => p.title)).toEqual(['C', 'B', 'A'])
  })

  test('supports ascending sort order', async () => {
    const res = await request(app).get('/api/v1/posts?sortBy=createdAt&sortOrder=ascending')
    expect(res.body.map((p) => p.title)).toEqual(['A', 'B', 'C'])
  })

  test('filters by author', async () => {
    const res = await request(app).get('/api/v1/posts?author=Alice')
    expect(res.body.map((p) => p.title).sort()).toEqual(['A', 'C'])
  })

  test('filters by tag', async () => {
    const res = await request(app).get('/api/v1/posts?tag=node')
    expect(res.body.map((p) => p.title).sort()).toEqual(['B', 'C'])
  })

  test('rejects filtering by author and tag together', async () => {
    const res = await request(app).get('/api/v1/posts?author=Alice&tag=node')
    expect(res.status).toBe(400)
  })

  // The frontend always sends ?author=&sortBy=...: an empty author must mean "no filter".
  test('treats an empty author parameter as no filter (what the frontend sends)', async () => {
    const res = await request(app).get('/api/v1/posts?author=&sortBy=createdAt&sortOrder=descending')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(3)
  })
})

describe('single post routes', () => {
  test('get, update and delete a post by id', async () => {
    const created = await new Post({ title: 'Original' }).save()
    const id = created._id.toString()

    const got = await request(app).get(`/api/v1/posts/${id}`)
    expect(got.status).toBe(200)
    expect(got.body.title).toBe('Original')

    const patched = await request(app).patch(`/api/v1/posts/${id}`).send({ title: 'Changed' })
    expect(patched.body.title).toBe('Changed')

    const deleted = await request(app).delete(`/api/v1/posts/${id}`)
    expect(deleted.status).toBe(204)

    const missing = await request(app).get(`/api/v1/posts/${id}`)
    expect(missing.status).toBe(404)
  })
})
