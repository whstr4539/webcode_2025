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

    // 开发模式下添加示例数据
    if (import.meta.env.DEV) {
      data.dataList = [
        {
          volunteerId: 1,
          personId: 1,
          studentNum: '20230001',
          studentName: '张三',
          activityName: '社区环保活动',
          activityType: 'ENVIRONMENTAL',
          activityTypeName: '环保服务',
          organization: '环保协会',
          location: '社区公园',
          startTime: '2024-01-15 09:00:00',
          endTime: '2024-01-15 12:00:00',
          duration: 3,
          description: '参与社区公园的垃圾清理和环境美化工作',
          status: 'COMPLETED',
          statusName: '已完成',
          createTime: '2024-01-10 10:00:00',
          updateTime: '2024-01-15 12:30:00'
        },
        {
          volunteerId: 2,
          personId: 2,
          studentNum: '20230002',
          studentName: '李四',
          activityName: '敬老院慰问活动',
          activityType: 'ELDERLY_CARE',
          activityTypeName: '敬老服务',
          organization: '青年志愿者协会',
          location: '阳光敬老院',
          startTime: '2024-02-20 14:00:00',
          endTime: '2024-02-20 17:00:00',
          duration: 3,
          description: '为敬老院老人表演节目、聊天陪伴',
          status: 'COMPLETED',
          statusName: '已完成',
          createTime: '2024-02-15 09:00:00',
          updateTime: '2024-02-20 17:30:00'
        }
      ];
      data.pagination.total = data.dataList.length;
    } else {
      await this.getVolunteerDataPage(data);
    }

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
    let item = {
      volunteerId: 0,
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

    // 开发模式下使用模拟数据
    if (import.meta.env.DEV) {
      console.log('进入开发模式模拟数据逻辑');
      // 模拟提交成功
      if (data.currentIndex == -1) {
        console.log('添加新记录');
        // 添加新记录
        const newItem: VolunteerItem = {
          ...item,
          volunteerId: Date.now(),
          personId: 1,
          activityTypeName: data.activityTypeList.find(t => t.value === item.activityType)?.title || '',
          statusName: data.statusList.find(s => s.value === item.status)?.title || '',
          createTime: new Date().toISOString(),
          updateTime: new Date().toISOString()
        };
        console.log('新记录数据:', newItem);

        // 确保dataList存在
        if (!data.dataList) {
          data.dataList = [];
        }

        // 使用数组解构创建新数组以触发响应式更新
        data.dataList = [newItem, ...data.dataList];
        data.pagination.total++;
        this.messageService.success("添加成功");
        console.log('添加成功，当前数据列表长度:', data.dataList.length);
      } else {
        console.log('更新现有记录，索引:', data.currentIndex);
        // 更新现有记录
        const updatedItem = {
          ...data.dataList[data.currentIndex],
          ...item,
          activityTypeName: data.activityTypeList.find(t => t.value === item.activityType)?.title || '',
          statusName: data.statusList.find(s => s.value === item.status)?.title || '',
          updateTime: new Date().toISOString()
        };

        // 使用数组解构创建新数组以触发响应式更新
        const newDataList = [...data.dataList];
        newDataList[data.currentIndex] = updatedItem;
        data.dataList = newDataList;

        this.messageService.success("修改成功");
        console.log('修改成功');
      }
      return;
    }

    // 生产模式下调用真实API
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
