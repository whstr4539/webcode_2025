// base-service-impl.ts
import { DataResponse } from "~/infrastructure/models/request";
import { MenuInfo } from "~/infrastructure/models/store";
import { OptionItem } from "~/infrastructure/models/base";
import { IRequestService } from "~/infrastructure/boundaries/request-service";
import { IBaseService } from "~/infrastructure/boundaries/base-service";
import { ID_REQUEST_SERVICE } from "~/types";
import { inject, injectable } from "inversify";

@injectable()
export class BaseServiceImpl implements IBaseService {
  constructor(
    @inject(ID_REQUEST_SERVICE) private readonly requestService: IRequestService
  ) {}

  public async getMenuList(): Promise<MenuInfo[]> {
    try {
      // 后端接口是 POST /api/base/getMenuList，使用 generalRequest 发送空体
      const res = await this.requestService.generalRequest("/api/base/getMenuList", null);
      if (!res) {
        throw new Error("No data received from server");
      }
      // 后端返回可能是 DataResponse 或直接数组，兼容处理
      if (Array.isArray(res)) return res as MenuInfo[];
      if (res.data && Array.isArray(res.data)) return res.data as MenuInfo[];
      // 如果结构不符合，尝试直接返回 res.itemList 或空数组
      if (res.itemList && Array.isArray(res.itemList)) return res.itemList as MenuInfo[];
      return [];
    } catch (error) {
      console.error("Failed to fetch menu list:", error);
      return [];
    }
  }

  public async getDataBaseUserName(): Promise<string> {
    const res = await this.requestService.generalRequest("/api/base/getDataBaseUserName", null);
    return res.data as string;
  }
  public async getMainPageData(): Promise<DataResponse> {
    const res = await this.requestService.generalRequest("/api/statistics/getMainPageData", null);
    return res as DataResponse;
  }
  public async getDictionaryOptionItemList(code: string): Promise<OptionItem[]> {
    const res = await this.requestService.generalRequest("/api/base/getDictionaryOptionItemList", { code: code, });
    return res.itemList as OptionItem[];
  }

}
