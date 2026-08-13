import { mkdir, readFile, writeFile, unlink } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Page } from './types.js'

/* ────────────────────────────────────────────────────────────────────────────
   Simple, dependency-free persistence: pages live in data/pages.json, images
   are written to data/uploads/ and served as /uploads/<file>. No database — a
   personal sketchbook doesn't need one, and this deploys anywhere with a disk.
   ──────────────────────────────────────────────────────────────────────────── */

const __dirname = dirname(fileURLToPath(import.meta.url))
export const DATA_DIR = join(__dirname, '..', 'data')
export const UPLOADS_DIR = join(DATA_DIR, 'uploads')
const DB_FILE = join(DATA_DIR, 'pages.json')

export async function init(): Promise<void> {
  await mkdir(UPLOADS_DIR, { recursive: true })
  if (!existsSync(DB_FILE)) await writeFile(DB_FILE, '[]', 'utf8')
}

async function readAll(): Promise<Page[]> {
  try {
    return JSON.parse(await readFile(DB_FILE, 'utf8')) as Page[]
  } catch {
    return []
  }
}

async function writeAll(pages: Page[]): Promise<void> {
  await writeFile(DB_FILE, JSON.stringify(pages, null, 2), 'utf8')
}

export async function list(): Promise<Page[]> {
  return (await readAll()).sort((a, b) => b.date.localeCompare(a.date) || b.number - a.number)
}

export async function getBySlug(slug: string): Promise<Page | undefined> {
  return (await readAll()).find((p) => p.slug === slug)
}

function extFromDataUrl(dataUrl: string): string {
  const m = /^data:image\/([a-z0-9.+-]+)/i.exec(dataUrl)
  const sub = (m?.[1] ?? 'png').toLowerCase()
  return sub === 'jpeg' ? 'jpg' : sub
}

/** Persist a data-URL image to disk, return its public path. */
async function saveImage(dataUrl: string, slug: string): Promise<string> {
  const ext = extFromDataUrl(dataUrl)
  const b64 = dataUrl.slice(dataUrl.indexOf(',') + 1)
  const file = `${slug}-${Date.now().toString(36)}.${ext}`
  await writeFile(join(UPLOADS_DIR, file), Buffer.from(b64, 'base64'))
  return `/uploads/${file}`
}

async function deleteImageFile(imageUrl?: string): Promise<void> {
  if (!imageUrl || !imageUrl.startsWith('/uploads/')) return
  try {
    await unlink(join(UPLOADS_DIR, imageUrl.replace('/uploads/', '')))
  } catch {
    /* already gone */
  }
}

/** Insert or update a page. If `image` is a data URL, it's saved to disk and
    replaced with the hosted path. Returns the stored page. */
export async function upsert(input: Page): Promise<Page> {
  const pages = await readAll()
  const i = pages.findIndex((p) => p.id === input.id)
  const prev = i >= 0 ? pages[i] : undefined

  let image = input.image
  if (image?.startsWith('data:')) {
    await deleteImageFile(prev?.image) // replace old file if any
    image = await saveImage(image, input.slug)
  }

  const page: Page = { ...input, image, updatedAt: Date.now() }
  if (i >= 0) pages[i] = page
  else pages.push(page)
  await writeAll(pages)
  return page
}

export async function remove(id: string): Promise<boolean> {
  const pages = await readAll()
  const target = pages.find((p) => p.id === id)
  if (!target) return false
  await deleteImageFile(target.image)
  await writeAll(pages.filter((p) => p.id !== id))
  return true
}
