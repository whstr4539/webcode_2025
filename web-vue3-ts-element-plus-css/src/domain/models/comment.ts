export interface Comment {
  id?: number
  postId?: number
  parentId?: number | null
  content: string
  authorId?: number | null
  authorName?: string | null
  createdAt?: string | null
  updatedAt?: string | null
  status?: 'PUBLISHED' | 'DELETED' | 'DRAFT'
  replies?: Comment[]
}

export namespace Comment {
  export type Status = 'PUBLISHED' | 'DELETED' | 'DRAFT'
}
