import { StudentLeaveData, StudentLeaveItem } from "~/domain/models/approve";
import { ID_APPROVE_SERVICE, ID_MESSAGE_SERVICE, ID_REQUEST_SERVICE, ID_COMM_SERVICE } from "~/types";
import { IMessageService } from "~/infrastructure/boundaries/message-service";
import { IApproveService } from "~/domain/boundaries/approve-service";
import { IRequestService } from "~/infrastructure/boundaries/request-service";
import { ICommService } from "~/infrastructure/boundaries/comm-service";
import { inject, injectable } from "inversify";
@injectable()
export class StudentLeavePresenter {
    constructor(
        @inject(ID_MESSAGE_SERVICE) private readonly messageService: IMessageService,
        @inject(ID_APPROVE_SERVICE) private readonly service: IApproveService,
        @inject(ID_REQUEST_SERVICE) private readonly requestService: IRequestService,
        @inject(ID_COMM_SERVICE) private readonly commService: ICommService
    ) { }
    public async LeaveInit(): Promise<StudentLeaveData> {
        let data = {} as StudentLeaveData;
        data.numName = "";
        data.dataList = [];
        data.studentList = [];
        data.teacherList = [];
        data.currentIndex = 0;
        data.search = "";
        data.state=-1;
        data.studentList = await this.service.getStudentItemOptionList();
        data.teacherList = await this.service.getTeacherItemOptionList();
        data.studentList.unshift({ id: 0, value: "", title: "请选择" });
        data.teacherList.unshift({ id: 0, value: "", title: "请选择" });
        await this.getLeaveList(data);
        return data;
    }
    public async getLeaveList(data: StudentLeaveData): Promise<void> {
        data.dataList = await this.service.getStudentLeaveList(data.search, data.state);
    }
    public addItem(data: StudentLeaveData): StudentLeaveItem {
        let item = { studentLeaveId: 0, studentNum: "", studentName: "", state: 0, reason: "", teacherNum: "", teacherName: "", leaveDate: "", studentId: 0, teacherId: 0 } as StudentLeaveItem;
        return item;
    }
    public editItem(data: StudentLeaveData, index: number): StudentLeaveItem {
        let item = { ...data.dataList[index] } as StudentLeaveItem;
        data.currentIndex = index;
        return item;
    }
    public async itemSubmit(item: StudentLeaveItem, data: StudentLeaveData,state:number): Promise<void> {
        if(item.state>0&&state==0){
            return this.messageService.error("已提交申请，不能再修改");
        }
        if(item.state>1&&state==1){
            return this.messageService.error("已审核，不能重复申请");
        }
        item.state=state;
        const res = await this.service.LeaveSave(item);
        if (res.code == 0) {
            this.messageService.success("添加修改成功");
            this.getLeaveList(data);
        } else {
            this.messageService.error(res.msg);
        }
    }
    async deleteItem(data: StudentLeaveData, index: number) {
        const result = await this.messageService.confirm("确认删除记录吗?");
        if (!result) {
            return;
        }
        const res = await this.service.LeaveDelete(data.dataList[index].studentLeaveId);
        if (res.code == 0) {
            this.messageService.success("删除成功");
            data.dataList.splice(index, 1);
        } else {
            this.messageService.error(res.msg);
        }
    };
    async okItem(data: StudentLeaveData, index: number,state:number) {
        const item = {...data.dataList[index]};
        item.state=state;
        await this.itemSubmit2(item, data,state);
    }
    async noItem(data: StudentLeaveData, index: number,state:number) {
        const item = {...data.dataList[index]};
        item.state=state;
        await this.itemSubmit2(item, data,state);
    }
    async itemSubmit2(item: StudentLeaveItem, data: StudentLeaveData,state:number) {
        if(state!=1) item.state=state;
        const res = await this.service.LeaveCheck(item);
        if (res.code == 0) {
            this.messageService.success("添加修改成功");
            this.getLeaveList(data);
        } else {
            this.messageService.error(res.msg);
        }
    }

}