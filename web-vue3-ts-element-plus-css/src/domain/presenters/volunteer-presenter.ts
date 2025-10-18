import { VolunteerData, VolunteerItem } from "~/domain/models/volunteer";
import { ID_REQUEST_SERVICE, ID_MESSAGE_SERVICE, ID_BASE_SERVICE, ID_COMM_SERVICE } from "~/types";
import { IRequestService } from "~/infrastructure/boundaries/request-service";
import { ICommService } from "~/infrastructure/boundaries/comm-service";
import { IMessageService } from "~/infrastructure/boundaries/message-service";
import { IBaseService } from "~/infrastructure/boundaries/base-service";
import { inject, injectable } from "inversify";

@injectable()
export class VolunteerPresenter {
  constructor(
    @inject(ID_REQUEST_SERVICE) private readonly requestService: IRequestService,
    @inject(ID_COMM_SERVICE) private readonly commService: ICommService,
    @inject(ID_MESSAGE_SERVICE) private readonly messageService: IMessageService,
    @inject(ID_BASE_SERVICE) private readonly baseService: IBaseService
  ) { }

  public async volunteerInit(): Promise<VolunteerData> {
    let data = {} as VolunteerData;
    data.pagination = {
      currentPage: 1,
      pageSize: 10,
      total: 0
    };
    data.authHeader = this.requestService.getAuthHeader();
    data.searchKey = "";
    data.activityTypeList = await this.baseService.getDictionaryOptionItemList("VOLUNTEER_TYPE");
    data.statusList = await this.baseService.getDictionaryOptionItemList("VOLUNTEER_STATUS");
    data.activityTypeList.unshift({ id: 0, value: "", title: "请选择..." });
    data.statusList.unshift({ id: 0, value: "", title: "请选择..." });
    await this.getVolunteerDataPage(data);
    return data;
  }

  public async getVolunteerDataPage(data: VolunteerData): Promise<void> {
    const res = await this.requestService.generalRequest("/api/volunteer/getVolunteerPageData", {
      searchKey: data.searchKey,
      currentPage: data.pagination.currentPage,
      pageSize: data.pagination.pageSize
    });
    data.pagination.total = res.data.dataTotal;
    data.pagination.pageSize = res.data.pageSize;
    data.dataList = res.data.dataList;
  }

  public async doExport(data: VolunteerData): Promise<void> {
    const res = await this.requestService.downloadPost(
      "/api/volunteer/getVolunteerListExcl",
      "志愿服务记录.xlsx",
      {
        searchKey: data.searchKey,
      }
    );
    if (res != 200) {
      this.messageService.error("导出失败！");
    }
  }

  public addItem(data: VolunteerData): VolunteerItem {
    let item = {} as VolunteerItem;
    data.currentIndex = -1;
    return item;
  }

  public async editItem(data: VolunteerData, index: number): Promise<VolunteerItem> {
    let item = { ...data.dataList[index] } as VolunteerItem;
    data.currentIndex = index;
    return item;
  }

  public async itemSubmit(item: VolunteerItem, data: VolunteerData): Promise<void> {
    const res = await this.requestService.generalRequest("/api/volunteer/volunteerEditSave", item);
    if (res.code == 0) {
      let volunteerId = res.data;
      const updatedItem = await this.requestService.generalRequest("/api/volunteer/getVolunteerInfo", { volunteerId });
      if (data.currentIndex == -1) {
        data.dataList.push(updatedItem);
        data.pagination.total++;
        this.messageService.success("添加成功");
      } else {
        data.dataList[data.currentIndex] = updatedItem;
        this.messageService.success("修改成功");
      }
    } else {
      this.messageService.error(res.msg);
    }
  }

  async deleteItem(data: VolunteerData, index: number) {
    const result = await this.messageService.confirm("确认删除志愿服务记录吗?");
    if (!result) {
      return;
    }
    const res = await this.requestService.generalRequest("/api/volunteer/volunteerDelete", {
      volunteerId: data.dataList[index].volunteerId
    });
    if (res.code == 0) {
      this.messageService.success("删除成功");
      data.dataList.splice(index, 1);
      data.pagination.total--;
    } else {
      this.messageService.error(res.msg);
    }
  }
}
