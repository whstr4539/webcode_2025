import { DataResponse } from "~/infrastructure/models/request";
import { OptionItem } from "~/infrastructure/models/base";
import { StudentLeaveItem } from "~/domain/models/approve";
import { IRequestService } from "~/infrastructure/boundaries/request-service";
import { IApproveService } from "~/domain/boundaries/approve-service";
import { ID_REQUEST_SERVICE, } from "~/types";
import { inject, injectable } from "inversify";

@injectable()
export class ApproveServiceImpl implements IApproveService {
    constructor(
        @inject(ID_REQUEST_SERVICE) private readonly requestService: IRequestService
    ) { }
    public async getStudentLeaveList(search:string,state: number | null): Promise<StudentLeaveItem[]> {
        const res = await this.requestService.generalRequest('api/studentLeave/getStudentLeaveList', {
            search:search,
            state:state
        });
        return res.data as StudentLeaveItem[];
    }
    public async LeaveDelete(studentLeaveId: number): Promise<DataResponse> {
        const res = await this.requestService.generalRequest("/api/studentLeave/leaveDelete", {
            studentLeaveId: studentLeaveId,
        });
        return res as DataResponse;
    }
    public async LeaveSave(data: StudentLeaveItem): Promise<DataResponse> {
        const res = await this.requestService.generalRequest("/api/studentLeave/studentLeaveSave", data);
        return res as DataResponse;
    }
    public async LeaveCheck(data: StudentLeaveItem): Promise<DataResponse> {
        const res = await this.requestService.generalRequest("/api/studentLeave/studentLeaveCheck", data);
        return res as DataResponse;
    }
     public async getStudentItemOptionList(): Promise<OptionItem[]> {
        const res = await this.requestService.generalRequest("/api/studentLeave/getStudentItemOptionList", null);
        return res.itemList as OptionItem[];
    }
    public async getTeacherItemOptionList(): Promise<OptionItem[]> {
        const res = await this.requestService.generalRequest("/api/studentLeave/getTeacherItemOptionList", null);
        return res.itemList as OptionItem[];
    }
}