export interface ForumCommentItem {
    commentId: number;
    postId: number;
    content: string;
    authorName: string;
    authorNum: string;
    createTime: string;
    updateTime: string;
}

export interface ForumCommentData {
    dataList: ForumCommentItem[];
    currentIndex: number;
}