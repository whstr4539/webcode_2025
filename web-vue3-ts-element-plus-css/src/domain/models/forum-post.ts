export interface ForumPost {
  id?: number
  title: string
  content: string
  authorId?: number | null
  authorName?: string | null
  createdAt?: string | null
  updatedAt?: string | null
  status?: 'PUBLISHED' | 'DRAFT' | 'DELETED'
}

export namespace ForumPost {
  export type Status = 'PUBLISHED' | 'DRAFT' | 'DELETED'
}
