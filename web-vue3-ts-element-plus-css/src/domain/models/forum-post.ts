import { OptionItem } from "~/infrastructure/models/base";

export interface ForumPostItem {
    postId: number;
    title: string;
    content: string;
    authorName: string;
    authorNum: string;
    viewCount: number;
    likeCount: number;
    commentCount: number;
    createTime: string;
    updateTime: string;
    category: string;
    isTop: boolean;
    isHot: boolean;
    tags: string;
}

export interface ForumPostData {
    search: string;
    category: string;
    dataList: ForumPostItem[];
    categoryList: OptionItem[];
    currentIndex: number;
}