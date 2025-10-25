import { OptionItem } from "~/infrastructure/models/base";

// 志愿服务项目数据项定义
export interface VolunteerItem {
  volunteerId: number | null;
  personId: number;
  studentNum: string;
  studentName: string;
  className: string;
  activityName: string;
  organization: string;
  location: string;
  startTime: string;
  endTime: string;
  duration: number;
  description: string;
  createTime: string;
  updateTime: string;
}

// 志愿服务数据定义
export interface VolunteerData {
  authHeader: any;
  searchKey: string;
  dataList: VolunteerItem[];
  currentIndex: number;
  studentList: OptionItem[];
  startTime: string;
  endTime: string;
  personId: number;
}
