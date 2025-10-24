import { inject, injectable } from "inversify";
import { IForumService } from "~/infrastructure/boundaries/forum-service";
import { IRequestService } from "~/infrastructure/boundaries/request-service";
import { ID_REQUEST_SERVICE } from "~/types";
import { ForumPost } from "~/domain/models/forum-post";
import { Comment } from "~/domain/models/comment";

@injectable()
export class ForumServiceImpl implements IForumService {
  constructor(@inject(ID_REQUEST_SERVICE) private readonly request: IRequestService) {}

  async listPosts(status?: string, page = 0, size = 10): Promise<any> {
    const q = new URLSearchParams();
    if (status) q.set("status", status);
    q.set("page", String(page));
    q.set("size", String(size));
    return await this.request.get(`/api/posts?${q.toString()}`);
  }

  async getPost(id: number): Promise<ForumPost> {
    return await this.request.get(`/api/posts/${id}`);
  }

  async createPost(post: Partial<ForumPost>): Promise<ForumPost> {
    return await this.request.post(`/api/posts`, post);
  }

  async updatePost(id: number, post: Partial<ForumPost>): Promise<ForumPost> {
    return await this.request.put(`/api/posts/${id}`, post);
  }

  async deletePost(id: number): Promise<void> {
    await this.request.delete(`/api/posts/${id}`);
  }

  async listComments(postId: number, page = 0, size = 20): Promise<any> {
    const q = new URLSearchParams();
    q.set("page", String(page));
    q.set("size", String(size));
    return await this.request.get(`/api/posts/${postId}/comments?${q.toString()}`);
  }

  async listTopLevelComments(postId: number): Promise<Comment[]> {
    return await this.request.get(`/api/posts/${postId}/comments/top`);
  }

  async addComment(postId: number, comment: Partial<Comment>): Promise<Comment> {
    return await this.request.post(`/api/posts/${postId}/comments`, comment);
  }

  async replyComment(postId: number, parentId: number, reply: Partial<Comment>): Promise<Comment> {
    return await this.request.post(`/api/posts/${postId}/comments/${parentId}/reply`, reply);
  }

  async deleteComment(id: number): Promise<void> {
    await this.request.delete(`/api/comments/${id}`);
  }
}
