import { VolunteerData, VolunteerItem } from "~/domain/models/volunteer";
import { ID_REQUEST_SERVICE, ID_MESSAGE_SERVICE, ID_BASE_SERVICE, ID_COMM_SERVICE, ID_VOLUNTEER_SERVICE, ID_PERSON_SERVICE, ID_TEACHING_SERVICE } from "~/types";
import { IRequestService } from "~/infrastructure/boundaries/request-service";
import { ICommService } from "~/infrastructure/boundaries/comm-service";
import { IMessageService } from "~/infrastructure/boundaries/message-service";
import { IBaseService } from "~/infrastructure/boundaries/base-service";
import { IVolunteerService } from "~/domain/boundaries/volunteer-service";
import { IPersonService } from "~/domain/boundaries/person-service";
import { ITeachingService } from "~/domain/boundaries/teaching-service";
import { inject, injectable } from "inversify";

@injectable()
export class VolunteerPresenter {
  constructor(
    @inject(ID_REQUEST_SERVICE) private readonly requestService: IRequestService,
    @inject(ID_COMM_SERVICE) private readonly commService: ICommService,
    @inject(ID_MESSAGE_SERVICE) private readonly messageService: IMessageService,
    @inject(ID_BASE_SERVICE) private readonly baseService: IBaseService,
    @inject(ID_VOLUNTEER_SERVICE) private readonly volunteerService: IVolunteerService,
    @inject(ID_PERSON_SERVICE) private readonly personService: IPersonService,
    @inject(ID_TEACHING_SERVICE) private readonly teachingService: ITeachingService
  ) { }

  public async volunteerInit(): Promise<VolunteerData> {
    let data = {} as VolunteerData;
    data.authHeader = this.requestService.getAuthHeader();
    data.searchKey = "";
    data.personId = 0;
    data.studentList = await this.teachingService.getStudentItemOptionList();
    data.studentList.unshift({ id: 0, value: "", title: "请选择" });

    await this.getVolunteerDataPage(data);

    return data;
  }

  public async getVolunteerDataPage(data: VolunteerData): Promise<void> {
    try {
      const pageData = await this.volunteerService.getVolunteerPageData(
        data.searchKey,
        data.personId,
        "", // activityType - 已删除，传空字符串
        "", // status - 已删除，传空字符串
        1, // currentPage
        1000 // pageSize - 设置为较大的值以获取所有数据
      );

      // 处理返回的数据，确保学号和姓名正确分离
      if (pageData.dataList && Array.isArray(pageData.dataList)) {
        data.dataList = pageData.dataList.map((item: any) => {
          // 如果后端返回的数据中studentName字段包含学号，需要分离处理
          if (item.studentName && item.studentName.includes('-')) {
            const parts = item.studentName.split('-');
            if (parts.length >= 2) {
              // 格式：学号-姓名 或 学号-姓名-班级
              return {
                ...item,
                studentNum: parts[0]?.trim() || item.studentNum || '',
                studentName: parts[1]?.trim() || item.studentName || '',
                className: parts[2]?.trim() || item.className || ''
              };
            }
          }
          return item;
        });
      } else {
        data.dataList = [];
      }
    } catch (error) {
      console.error("获取志愿服务数据失败:", error);
      this.messageService.error("获取志愿服务数据失败");
      data.dataList = [];
    }
  }

  public async doExport(data: VolunteerData): Promise<void> {
    const res = await this.requestService.downloadPost(
      "/api/volunteer/getVolunteerListExcl",
      "志愿服务记录.xlsx",
      {
        searchKey: data.searchKey,
        personId: data.personId,
        activityType: "", // activityType - 已删除，传空字符串
        status: "" // status - 已删除，传空字符串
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
      className: '',
      activityName: '',
      organization: '',
      location: '',
      startTime: '',
      endTime: '',
      duration: 0,
      description: '',
      createTime: '',
      updateTime: ''
    } as VolunteerItem;
    data.currentIndex = -1;
    return item;
  }

  // 根据学生ID获取学生详细信息 - 修复姓名和学号显示问题
  public async getStudentInfo(personId: number): Promise<{ studentNum: string; studentName: string; className: string }> {
    try {
      // 从学生列表中查找对应的学生信息
      const studentList = await this.teachingService.getStudentItemOptionList();
      const student = studentList.find(s => s.id === personId);

      if (student && student.id !== 0) {
        // 正确解析学生信息，确保学号和姓名分离
        // 假设学生信息格式为：学号-姓名-班级 或类似格式
        const studentInfo = student.title || '';
        const parts = studentInfo.split('-');

        if (parts.length >= 3) {
          // 格式：学号-姓名-班级
          return {
            studentNum: parts[0]?.trim() || '',
            studentName: parts[1]?.trim() || '',
            className: parts[2]?.trim() || ''
          };
        } else if (parts.length === 2) {
          // 格式：学号-姓名
          return {
            studentNum: parts[0]?.trim() || '',
            studentName: parts[1]?.trim() || '',
            className: ''
          };
        } else {
          // 如果无法解析，尝试从value字段获取学号，从title字段获取姓名
          // 避免显示包含学号的完整字符串
          const titleWithoutNumber = student.title?.replace(student.value || '', '')?.replace(/^-/, '')?.trim() || '';
          return {
            studentNum: student.value || '',
            studentName: titleWithoutNumber || student.title || '',
            className: ''
          };
        }
      }

      return { studentNum: '', studentName: '', className: '' };
    } catch (error) {
      console.error('获取学生信息失败:', error);
      return { studentNum: '', studentName: '', className: '' };
    }
  }

  public async editItem(data: VolunteerData, index: number): Promise<VolunteerItem> {
    let item = { ...data.dataList[index] } as VolunteerItem;
    data.currentIndex = index;

    // 确保编辑时学生信息正确显示
    if (item.personId && item.personId > 0) {
      const studentInfo = await this.getStudentInfo(item.personId);
      item.studentNum = studentInfo.studentNum;
      item.studentName = studentInfo.studentName;
      item.className = studentInfo.className;
    }

    return item;
  }

  public async itemSubmit(item: VolunteerItem, data: VolunteerData): Promise<void> {
    console.log('itemSubmit 方法被调用，当前模式:', import.meta.env.DEV ? '开发模式' : '生产模式');
    console.log('提交的数据:', item);
    console.log('当前索引:', data.currentIndex);

    try {
      // 获取学生信息 - 与奖学金管理保持一致
      let studentNum = item.studentNum || '';
      let studentName = item.studentName || '';
      let className = item.className || '';

      if (item.personId && item.personId > 0) {
        const studentInfo = await this.getStudentInfo(item.personId);
        studentNum = studentInfo.studentNum;
        studentName = studentInfo.studentName;
        className = studentInfo.className;
      }

      // 使用新的VolunteerService进行提交，包含完整的学生信息
      const result = await this.volunteerService.volunteerEditSave({
        ...item,
        studentNum,
        studentName,
        className
      });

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
