import { VolunteerData, VolunteerItem } from "~/domain/models/volunteer";
import { ID_REQUEST_SERVICE, ID_MESSAGE_SERVICE, ID_BASE_SERVICE, ID_COMM_SERVICE, ID_VOLUNTEER_SERVICE } from "~/types";
import { IRequestService } from "~/infrastructure/boundaries/request-service";
import { ICommService } from "~/infrastructure/boundaries/comm-service";
import { IMessageService } from "~/infrastructure/boundaries/message-service";
import { IBaseService } from "~/infrastructure/boundaries/base-service";
import { IVolunteerService } from "~/domain/boundaries/volunteer-service";
import { inject, injectable } from "inversify";

@injectable()
export class VolunteerPresenter {
  constructor(
    @inject(ID_REQUEST_SERVICE) private readonly requestService: IRequestService,
    @inject(ID_COMM_SERVICE) private readonly commService: ICommService,
    @inject(ID_MESSAGE_SERVICE) private readonly messageService: IMessageService,
    @inject(ID_BASE_SERVICE) private readonly baseService: IBaseService,
    @inject(ID_VOLUNTEER_SERVICE) private readonly volunteerService: IVolunteerService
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
    const pageData = await this.volunteerService.getVolunteerPageData(
      data.searchKey,
      data.pagination.currentPage,
      data.pagination.pageSize
    );
    data.pagination.total = pageData.dataTotal;
    data.pagination.pageSize = pageData.pageSize;
    data.dataList = pageData.dataList;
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
    let item = {
      volunteerId: null, // 新增记录时设置为null，让后端自动生成ID
      personId: 0,
      studentNum: '',
      studentName: '',
      activityName: '',
      activityType: '',
      activityTypeName: '',
      organization: '',
      location: '',
      startTime: '',
      endTime: '',
      duration: 0,
      description: '',
      status: '',
      statusName: '',
      createTime: '',
      updateTime: ''
    } as VolunteerItem;
    data.currentIndex = -1;
    return item;
  }

  public async editItem(data: VolunteerData, index: number): Promise<VolunteerItem> {
    let item = { ...data.dataList[index] } as VolunteerItem;
    data.currentIndex = index;
    return item;
  }

  public async itemSubmit(item: VolunteerItem, data: VolunteerData): Promise<void> {
    console.log('itemSubmit 方法被调用，当前模式:', import.meta.env.DEV ? '开发模式' : '生产模式');
    console.log('提交的数据:', item);
    console.log('当前索引:', data.currentIndex);

    try {
      // 使用新的VolunteerService进行提交
      const result = await this.volunteerService.volunteerEditSave(item);

      if (result.code === 0) {
        // 提交成功，刷新数据
        await this.getVolunteerDataPage(data);

        if (data.currentIndex == -1) {
          this.messageService.success("添加成功");
        } else {
          this.messageService.success("修改成功");
        }
      } else {
        this.messageService.error(result.msg || "提交失败");
      }
    } catch (error) {
      console.error('提交志愿服务记录失败:', error);
      this.messageService.error("提交失败，请检查网络连接");
    }
  }

  async deleteItem(data: VolunteerData, index: number) {
    const result = await this.messageService.confirm("确认删除志愿服务记录吗?");
    if (!result) {
      return;
    }

    const volunteerId = data.dataList[index].volunteerId;
    if (volunteerId === null) {
      this.messageService.error("无法删除未保存的记录");
      return;
    }

    try {
      const res = await this.volunteerService.volunteerDelete(volunteerId);
      if (res.code == 0) {
        this.messageService.success("删除成功");
        // 刷新数据
        await this.getVolunteerDataPage(data);
      } else {
        this.messageService.error(res.msg);
      }
    } catch (error) {
      console.error('删除志愿服务记录失败:', error);
      this.messageService.error("删除失败，请检查网络连接");
    }
  }
}
