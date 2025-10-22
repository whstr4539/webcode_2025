import { ForumPost } from "~/domain/models/forum-post";
import { Comment } from "~/domain/models/comment";

export interface IForumService {
  listPosts(status?: string, page?: number, size?: number): Promise<any>
  getPost(id: number): Promise<ForumPost>
  createPost(post: Partial<ForumPost>): Promise<ForumPost>
  updatePost(id: number, post: Partial<ForumPost>): Promise<ForumPost>
  deletePost(id: number): Promise<void>

  listComments(postId: number, page?: number, size?: number): Promise<any>
  listTopLevelComments(postId: number): Promise<Comment[]>
  addComment(postId: number, comment: Partial<Comment>): Promise<Comment>
  replyComment(postId: number, parentId: number, reply: Partial<Comment>): Promise<Comment>
  deleteComment(id: number): Promise<void>
}
