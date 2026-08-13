export interface Postit {
  id: string
  x: number
  y: number
  text: string
  tone: 'paper' | 'red' | 'dark'
  rotate: number
  width: number
}

export interface Page {
  id: string
  slug: string
  title: string
  date: string
  mood: string
  tags: string[]
  kind: 'writing' | 'study' | 'mixed'
  number: number
  symbol?: string
  excerpt?: string
  text?: string
  notes?: string[]
  /** stored as a public URL once persisted; may arrive as a data URL on write */
  image?: string
  imageRatio?: number
  postits: Postit[]
  createdAt: number
  updatedAt: number
}
