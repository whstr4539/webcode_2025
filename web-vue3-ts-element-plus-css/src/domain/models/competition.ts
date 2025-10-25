import { OptionItem } from "~/infrastructure/models/base";

export interface CompetitionType {
  id: number;
  name: string;
  description: string;
  level: string;
}

export interface CompetitionItem {
  competitionId: number;
  personId: number;
  competitionTypeId: number;
  studentNum: string;
  studentName: string;
  className: string;
  awardLevel: string;
  academicYear: string; // 添加学年字段
  competitionName?: string; // 添加可选的竞赛名称字段
}

export interface CompetitionData {
  personId: number;
  competitionTypeId: number;
  academicYear: string;
  semester: string;
  status: number;
  dataList: CompetitionItem[];
  studentList: OptionItem[];
  competitionTypeList: OptionItem[];
  academicYearList: OptionItem[];
  semesterList: OptionItem[];
  statusList: OptionItem[];
  awardLevelList: OptionItem[];
}