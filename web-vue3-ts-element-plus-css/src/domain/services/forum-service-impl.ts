import { DataResponse } from "~/infrastructure/models/request";
import { OptionItem } from "~/infrastructure/models/base";
import { ForumPostItem } from "~/domain/models/forum-post";
import { ForumCommentItem } from "~/domain/models/forum-comment";
import { IForumService } from "~/domain/boundaries/forum-service";
import { IRequestService } from "~/infrastructure/boundaries/request-service";
import { ID_REQUEST_SERVICE } from "~/types";
import { inject, injectable } from "inversify";

@injectable()
export class ForumServiceImpl implements IForumService {
    constructor(
        @inject(ID_REQUEST_SERVICE) private readonly requestService: IRequestService
    ) { }

    public async getForumPostList(search: string, category: string): Promise<ForumPostItem[]> {
        const res = await this.requestService.generalRequest('api/forumPost/getForumPostList', {
            search: search,
            category: category
        });
        return res.data as ForumPostItem[];
    }

    public async getForumPostDetail(postId: number): Promise<ForumPostItem> {
        const res = await this.requestService.generalRequest("/api/forumPost/getForumPostDetail", {
            postId: postId,
        });
        return res.data as ForumPostItem;
    }

    public async forumPostSave(data: ForumPostItem): Promise<DataResponse> {
        const res = await this.requestService.generalRequest("/api/forumPost/forumPostSave", data);
        return res as DataResponse;
    }

    public async forumPostDelete(postId: number): Promise<DataResponse> {
        const res = await this.requestService.generalRequest("/api/forumPost/forumPostDelete", {
            postId: postId,
        });
        return res as DataResponse;
    }

    public async getCategoryOptionList(): Promise<OptionItem[]> {
        try {
            const res = await this.requestService.generalRequest("/api/forumPost/getCategoryOptionList", null);
            
            // 检查响应是否有效
            if (!res ) {
                console.error("获取分类列表失败:", res?.msg || "未知错误");
                return []; // 返回空数组而不是抛出错误
            }
            
            return res.itemList as OptionItem[] || [];
        } catch (error) {
            console.error("获取分类列表异常:", error);
            return []; // 异常时返回空数组
        }
    }

    public async likePost(postId: number): Promise<DataResponse> {
        const res = await this.requestService.generalRequest("/api/forumPost/likePost", {
            postId: postId,
        });
        return res as DataResponse;
    }
    
    public async checkLikeStatus(postId: number): Promise<DataResponse> {
        const res = await this.requestService.generalRequest("/api/forumPost/checkLikeStatus", {
            postId: postId,
        });
        return res as DataResponse;
    }
    
   

    public async forumCommentSave(comment: ForumCommentItem): Promise<DataResponse> {
        const res = await this.requestService.generalRequest('api/forumComment/forumCommentSave', comment);
        return res as DataResponse;
    }

    public async getCommentList(postId: number): Promise<ForumCommentItem[]> {
        try {
            const res = await this.requestService.generalRequest('api/forumComment/getCommentList', {
                postId: postId
            });
            
            // 检查响应是否有效
            if (!res || !res.data) {
                console.error("获取评论列表失败:", res?.msg || "响应格式不正确");
                return []; // 返回空数组而不是抛出错误
            }
            
            return res.data as ForumCommentItem[] || [];
        } catch (error) {
            console.error("获取评论列表异常:", error);
            return []; // 异常时返回空数组
        }
    }

    public async forumCommentDelete(commentId: number): Promise<DataResponse> {
        const res = await this.requestService.generalRequest('api/forumComment/forumCommentDelete', {
            commentId: commentId
        });
        return res as DataResponse;
    }
}