import { Option } from "element-plus/es/components/select-v2/src/select.types";
import { OptionItem } from "~/infrastructure/models/base";

export interface StudentLeaveItem {
    leaveId: number;
    studentNum: string;
    studentName: string;
    state: number;
    reason: string;
    teacherNum:string;
    teacherName: string;
    leaveDate: string;
    studentId: number;
    teacherId: number;
    teacherComment: string;
    adminComment: string;
}

export interface StudentLeaveData {
    numName: string;
    search: string;
    state: number;
    stateName: string;
    dataList: StudentLeaveItem[];
    studentList: OptionItem[];
    teacherList: OptionItem[];
    currentIndex: number;
}
