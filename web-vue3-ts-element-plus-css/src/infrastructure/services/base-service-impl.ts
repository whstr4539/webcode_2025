import { DataResponse } from "~/infrastructure/models/request";
import { MenuInfo } from "~/infrastructure/models/store";
import { OptionItem } from "~/infrastructure/models/base";
import { IRequestService } from "~/infrastructure/boundaries/request-service";
import { IBaseService } from "~/infrastructure/boundaries/base-service";
import { ID_REQUEST_SERVICE, } from "~/types";
import { inject, injectable } from "inversify";
@injectable()
export class BaseServiceImpl implements IBaseService {
  constructor(
    @inject(ID_REQUEST_SERVICE) private readonly requestService: IRequestService
  ) { }
  public async getMenuList(): Promise<MenuInfo[]> {
    const res = await this.requestService.generalRequest("/api/base/getMenuList", null);
    let menuList = res.data as MenuInfo[];

    // 添加志愿服务到教务管理下
    menuList = this.addVolunteerToTeachingManagement(menuList);

    return menuList;
  }

  private addVolunteerToTeachingManagement(menuList: MenuInfo[]): MenuInfo[] {
    // 查找教务管理菜单项
    const teachingManagementIndex = menuList.findIndex(menu =>
      menu.title === "教务管理" || menu.name === "teachingManagement"
    );

    if (teachingManagementIndex !== -1) {
      // 如果教务管理存在，添加志愿服务子菜单
      const volunteerMenu: MenuInfo = {
        id: 1000, // 使用一个较大的ID避免冲突
        name: "volunteer",
        path: "volunteer",
        title: "志愿服务",
        sList: []
      };

      // 确保sList存在
      if (!menuList[teachingManagementIndex].sList) {
        menuList[teachingManagementIndex].sList = [];
      }

      // 检查是否已存在志愿服务菜单项
      const existingVolunteerIndex = menuList[teachingManagementIndex].sList.findIndex(
        item => item.name === "volunteer" || item.title === "志愿服务"
      );

      if (existingVolunteerIndex === -1) {
        menuList[teachingManagementIndex].sList.push(volunteerMenu);
      }
    }

    return menuList;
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
