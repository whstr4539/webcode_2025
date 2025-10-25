import { DataResponse } from "~/infrastructure/models/request";
import { OptionItem } from "~/infrastructure/models/base";
import { ForumPostItem } from "~/domain/models/forum-post";

export interface IForumService {
    getForumPostList(search: string, category: string): Promise<ForumPostItem[]>;
    getForumPostDetail(postId: number): Promise<ForumPostItem>;
    forumPostSave(data: ForumPostItem): Promise<DataResponse>;
    forumPostDelete(postId: number): Promise<DataResponse>;
    getCategoryOptionList(): Promise<OptionItem[]>;
    likePost(postId: number): Promise<DataResponse>;
}