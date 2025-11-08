import { DataResponse } from "~/infrastructure/models/request";
import { OptionItem } from "~/infrastructure/models/base";
import { ForumPostItem } from "~/domain/models/forum-post";
import { ForumCommentItem } from "~/domain/models/forum-comment";

export interface IForumService {
    getForumPostList(search: string, category: string): Promise<ForumPostItem[]>;
    getForumPostDetail(postId: number): Promise<ForumPostItem>;
    forumPostSave(data: ForumPostItem): Promise<DataResponse>;
    forumPostDelete(postId: number): Promise<DataResponse>;
    getCategoryOptionList(): Promise<OptionItem[]>;
    likePost(postId: number): Promise<DataResponse>;
    checkLikeStatus(postId: number): Promise<DataResponse>;
    
    // 评论相关方法
    getCommentList(postId: number): Promise<ForumCommentItem[]>;
    forumCommentSave(comment: ForumCommentItem): Promise<DataResponse>;
    forumCommentDelete(commentId: number): Promise<DataResponse>;
}