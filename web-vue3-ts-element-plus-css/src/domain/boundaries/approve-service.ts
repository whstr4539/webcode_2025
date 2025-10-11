import { DataResponse } from "~/infrastructure/models/request";
import { OptionItem } from "~/infrastructure/models/base";
import { StudentLeaveItem } from "~/domain/models/approve";

export interface IApproveService {
    getStudentLeaveList(search:string,state: number | null): Promise<StudentLeaveItem[]>;
    LeaveDelete(leaveId: number): Promise<DataResponse>;
    LeaveSave(data: StudentLeaveItem): Promise<DataResponse>;
    LeaveCheck(data: StudentLeaveItem): Promise<DataResponse>;
    getStudentItemOptionList(): Promise<OptionItem[]>;
    getTeacherItemOptionList(): Promise<OptionItem[]>;
}