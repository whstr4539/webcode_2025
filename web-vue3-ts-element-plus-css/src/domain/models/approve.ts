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
}

export interface StudentLeaveData {
    numName: string;
    dataList: StudentLeaveItem[];
    selectList: OptionItem[];
    currentIndex: number;
}
