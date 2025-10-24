import { ID_FORUM_SERVICE, ID_MESSAGE_SERVICE } from "~/types";
import { IForumService } from "~/infrastructure/boundaries/forum-service";
import { IMessageService } from "~/infrastructure/boundaries/message-service";
import { inject, injectable } from "inversify";

@injectable()
export class ForumPresenter {
  constructor(
    @inject(ID_MESSAGE_SERVICE) private readonly messageService: IMessageService,
    @inject(ID_FORUM_SERVICE) private readonly service: IForumService
  ) {}

  async createPost(title: string, content: string) {
    try {
      const res = await this.service.createPost({ title, content });
      this.messageService.success("创建成功");
      return res;
    } catch (e: any) {
      this.messageService.error(e?.message || "创建失败");
      throw e;
    }
  }

  async deletePost(id: number) {
    const ok = await this.messageService.confirm("确认删除该帖子吗?");
    if (!ok) return false;
    await this.service.deletePost(id);
    this.messageService.success("删除成功");
    return true;
  }
}
