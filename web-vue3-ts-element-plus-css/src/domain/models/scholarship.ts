import { OptionItem } from "~/infrastructure/models/base";

export interface ScholarshipType {
  id: number;
  name: string;
  description: string;
  amount: number;
}
export interface ScholarshipItem {
  scholarshipId: number;
  personId: number;
  scholarshipTypeId: number;
  studentNum: string;
  studentName: string;
  className: string;
  amount: number;
  academicYear: string;
  scholarshipName?: string; // 添加可选的奖学金名称字段
}
export interface ScholarshipData {
  personId: number;
  scholarshipTypeId: number;
  academicYear: string;
  semester: string;
  status: number;
  dataList: ScholarshipItem[];
  studentList: OptionItem[];
  scholarshipTypeList: OptionItem[];
  academicYearList: OptionItem[];
  semesterList: OptionItem[];
  statusList: OptionItem[];
}