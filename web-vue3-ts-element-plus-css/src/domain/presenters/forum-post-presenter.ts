import { ForumPostData, ForumPostItem } from "~/domain/models/forum-post";
import { ForumCommentItem } from "~/domain/models/forum-comment";
import { ID_FORUM_SERVICE, ID_MESSAGE_SERVICE } from "~/types";
import { IMessageService } from "~/infrastructure/boundaries/message-service";
import { IForumService } from "~/domain/boundaries/forum-service";
import { inject, injectable } from "inversify";
import { DataResponse } from "~/infrastructure/models/request";
import { OptionItem } from "~/infrastructure/models/base";
@injectable()
export class ForumPostPresenter {
    constructor(
        @inject(ID_MESSAGE_SERVICE) private readonly messageService: IMessageService,
        @inject(ID_FORUM_SERVICE) private readonly service: IForumService
    ) { }

    public async forumInit(): Promise<ForumPostData> {
        let data = {} as ForumPostData;
        data.search = "";
        data.category = "";
        data.dataList = [];
        data.categoryList = [];
        data.currentIndex = 0;
        
        data.categoryList = await this.service.getCategoryOptionList();
        data.categoryList.unshift({ id: 0, value: "", title: "全部分类" });
        
        await this.getPostList(data);
        return data;
    }

    public async getPostList(data: ForumPostData): Promise<void> {
        data.dataList = await this.service.getForumPostList(data.search, data.category);
    }

    public addItem(data: ForumPostData): ForumPostItem {
        let item = { 
            postId: 0, 
            title: "", 
            content: "", 
            authorName: "", 
            authorNum: "", 
            viewCount: 0, 
            likeCount: 0, 
            commentCount: 0, 
            createTime: "", 
            updateTime: "", 
            category: "", 
            isTop: false, 
            isHot: false, 
            tags: "" 
        } as ForumPostItem;
        return item;
    }

    public editItem(data: ForumPostData, index: number): ForumPostItem {
        let item = { ...data.dataList[index] } as ForumPostItem;
        data.currentIndex = index;
        return item;
    }

    public async itemSave(item: ForumPostItem, data: ForumPostData): Promise<void> {
        if (!item.title || item.title.trim() === "") {
            return this.messageService.error("标题不能为空");
        }
        if (!item.content || item.content.trim() === "") {
            return this.messageService.error("内容不能为空");
        }

        const res = await this.service.forumPostSave(item);
        if (res.code == 0) {
            this.messageService.success("保存成功");
            await this.getPostList(data);
        } else {
            this.messageService.error(res.msg);
        }
    }

    async deleteItem(data: ForumPostData, index: number) {
        const result = await this.messageService.confirm("确认删除此帖子吗?");
        if (!result) {
            return;
        }

        const res = await this.service.forumPostDelete(data.dataList[index].postId);
        if (res.code == 0) {
            this.messageService.success("删除成功");
            data.dataList.splice(index, 1);
        } else {
            this.messageService.error(res.msg);
        }
    }

    public async getPostDetail(postId: number): Promise<ForumPostItem> {
        return await this.service.getForumPostDetail(postId);
    }

    public async getCategoryOptionList(): Promise<OptionItem[]> {
        return await this.service.getCategoryOptionList();
    }

    public async deletePost(postId: number): Promise<DataResponse> {
        const result = await this.messageService.confirm("确认删除此帖子吗?");
        if (!result) {
            return { code: -1, msg: "取消删除", data: null };
        }

        const res = await this.service.forumPostDelete(postId);
        if (res.code == 0) {
            this.messageService.success("删除成功");
        } else {
            this.messageService.error(res.msg);
        }
        return res;
    }

    public async likePost(postId: number): Promise<DataResponse> {
        try {
            const res = await this.service.likePost(postId);
            if (res.code == 0) {
                const action = res.data?.action;
                if (action === "like") {
                    this.messageService.success("点赞成功");
                } else if (action === "unlike") {
                    this.messageService.success("取消点赞成功");
                }
            } else {
                this.messageService.error(res.msg);
            }
            return res;
        } catch (error) {
            console.error("点赞失败:", error);
            return { code: -1, msg: "点赞失败", data: null };
        }
    }
    
    public async checkLikeStatus(postId: number): Promise<boolean> {
        try {
            const res = await this.service.checkLikeStatus(postId);
            if (res.code == 0) {
                return res.data?.isLiked || false;
            }
            return false;
        } catch (error) {
            console.error("检查点赞状态失败:", error);
            return false;
        }
    }

    public async savePost(postData: ForumPostItem): Promise<DataResponse> {
        if (!postData.title || postData.title.trim() === "") {
            return { code: -1, msg: "标题不能为空", data: null };
        }
        if (!postData.content || postData.content.trim() === "") {
            return { code: -1, msg: "内容不能为空", data: null };
        }

        const res = await this.service.forumPostSave(postData);
        if (res.code == 0) {
            this.messageService.success("保存成功");
        } else {
            this.messageService.error(res.msg);
        }
        return res;
    }

    public async getCommentList(postId: number): Promise<ForumCommentItem[]> {
        return await this.service.getCommentList(postId);
    }

    public async submitComment(comment: ForumCommentItem): Promise<DataResponse> {
        if (!comment.content || comment.content.trim() === "") {
            return { code: -1, msg: "评论内容不能为空", data: null };
        }

        const res = await this.service.forumCommentSave(comment);
        if (res.code == 0) {
            this.messageService.success("评论成功");
        } else {
            this.messageService.error(res.msg);
        }
        return res;
    }

    public async deleteComment(commentId: number): Promise<DataResponse> {
        const result = await this.messageService.confirm("确认删除此评论吗?");
        if (!result) {
            return { code: -1, msg: "取消删除", data: null };
        }

        const res = await this.service.forumCommentDelete(commentId);
        if (res.code == 0) {
            this.messageService.success("删除成功");
        } else {
            this.messageService.error(res.msg);
        }
        return res;
    }
}