import Fastify from 'fastify'
import cors from '@fastify/cors'
import fastifyStatic from '@fastify/static'
import { init, list, getBySlug, upsert, remove, UPLOADS_DIR } from './store.js'
import type { Page } from './types.js'

const PORT = Number(process.env.PORT ?? 8010)
const HOST = process.env.HOST ?? '0.0.0.0'
const TOKEN = process.env.NOCTURNE_TOKEN ?? '' // if empty, writes are open (dev only)

const app = Fastify({
  logger: true,
  bodyLimit: 16 * 1024 * 1024, // base64 images can be a few MB
})

await app.register(cors, { origin: true })
await init()
await app.register(fastifyStatic, { root: UPLOADS_DIR, prefix: '/uploads/' })

/** Guard write routes with a bearer token when NOCTURNE_TOKEN is configured. */
function authorize(req: { headers: Record<string, unknown> }): boolean {
  if (!TOKEN) return true
  const header = String(req.headers['authorization'] ?? '')
  return header === `Bearer ${TOKEN}`
}

app.get('/api/health', async () => ({ ok: true, name: 'nocturne-api' }))

app.get('/api/pages', async () => ({ pages: await list() }))

app.get<{ Params: { slug: string } }>('/api/pages/:slug', async (req, reply) => {
  const page = await getBySlug(req.params.slug)
  if (!page) return reply.code(404).send({ error: 'not found' })
  return { page }
})

app.post<{ Body: Page }>('/api/pages', async (req, reply) => {
  if (!authorize(req)) return reply.code(401).send({ error: 'unauthorized' })
  if (!req.body?.title || !req.body?.slug) return reply.code(400).send({ error: 'title and slug required' })
  const saved = await upsert(req.body)
  return reply.code(201).send({ page: saved })
})

app.put<{ Params: { id: string }; Body: Page }>('/api/pages/:id', async (req, reply) => {
  if (!authorize(req)) return reply.code(401).send({ error: 'unauthorized' })
  const saved = await upsert({ ...req.body, id: req.params.id })
  return { page: saved }
})

app.delete<{ Params: { id: string } }>('/api/pages/:id', async (req, reply) => {
  if (!authorize(req)) return reply.code(401).send({ error: 'unauthorized' })
  const ok = await remove(req.params.id)
  if (!ok) return reply.code(404).send({ error: 'not found' })
  return { ok: true }
})

try {
  await app.listen({ port: PORT, host: HOST })
  app.log.info(`nocturne-api on http://${HOST}:${PORT} — writes ${TOKEN ? 'protected' : 'OPEN (no token set)'}`)
} catch (err) {
  app.log.error(err)
  process.exit(1)
}
