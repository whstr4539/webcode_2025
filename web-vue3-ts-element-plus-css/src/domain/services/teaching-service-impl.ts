import { DataResponse } from "~/infrastructure/models/request";
import { OptionItem } from "~/infrastructure/models/base";
import { CourseItem } from "~/domain/models/teaching";
import { IRequestService } from "~/infrastructure/boundaries/request-service";
import { ITeachingService } from "~/domain/boundaries/teaching-service";
import { ID_REQUEST_SERVICE, } from "~/types";
import { inject, injectable } from "inversify";
@injectable()
export class TeachingServiceImpl implements ITeachingService {
    constructor(
        @inject(ID_REQUEST_SERVICE) private readonly requestService: IRequestService
    ) { }

    public async getCourseList(
        numName: string | null
    ): Promise<CourseItem[]> {
        const res = await this.requestService.generalRequest("/api/course/getCourseList", {
            numName: numName,
        });
        return res.data as CourseItem[];
    }
    //删除课程后台数据请求方法
    public async courseDelete(courseId: number): Promise<DataResponse> {
        const res = await this.requestService.generalRequest("/api/course/courseDelete", {
            courseId: courseId,
        });
        return res as DataResponse;
    }
    //课程保存后台数据请求方法
    public async courseSave(data: CourseItem): Promise<DataResponse> {
        const res = await this.requestService.generalRequest("/api/course/courseSave", data);
        return res as DataResponse;
    }
    //获取学生选择项列表后台数据请求方法
    public async getStudentItemOptionList(): Promise<OptionItem[]> {
        const res = await this.requestService.generalRequest("/api/score/getStudentItemOptionList", null);
        if (!res || !res.itemList) {
            // 当API请求失败时返回空数组
            return [];
        }
        return res.itemList as OptionItem[];
    }
    //获取课程选择项列表后台数据请求方法
    public async getCourseItemOptionList(): Promise<OptionItem[]> {
        const res = await this.requestService.generalRequest("/api/score/getCourseItemOptionList", null);
        if (!res || !res.itemList) {
            // 当API请求失败时返回空数组
            return [];
        }
        return res.itemList as OptionItem[];
    }
    //获取成绩列表后台数据请求方法
    public async getScoreList(
        personId: number | null,
        courseId: number | null
    ): Promise<[]> {
        const res = await this.requestService.generalRequest("/api/score/getScoreList", {
            personId: personId,
            courseId: courseId,
        });
        if (!res || !res.data) {
            // 当API请求失败时返回空数组
            return [];
        }
        return res.data as [];
    }
    
    //成绩保存后台数据请求方法
    public async scoreSave(
        scoreId: number | null,
        personId: number,
        courseId: number,
        mark: number
    ): Promise<DataResponse> {
        const res = await this.requestService.generalRequest("/api/score/scoreSave", {
            scoreId: scoreId,
            personId: personId,
            courseId: courseId,
            mark: mark,
        });
        return res as DataResponse;
    }
    //成绩删除后台数据请求方法
    public async scoreDelete(scoreId: number): Promise<DataResponse> {
        const res = await this.requestService.generalRequest("/api/score/scoreDelete", {
            scoreId: scoreId,
        });
        return res as DataResponse;
    }
    public async getScholarshipList(
        personId: number | null,
        scholarshipTypeId: number | null,
        academicYear?: string
    ): Promise<[]> {
        const res = await this.requestService.generalRequest("/api/scholarship/getScholarshipList", {
            personId: personId,
            scholarshipTypeId: scholarshipTypeId,
            academicYear: academicYear,
        });
        if (!res || !res.data) {
            // 当API请求失败时返回空数组
            return [];
        }
        return res.data as [];
    }
    
    
    // 奖学金保存后台数据请求方法
    public async scholarshipSave(
        scholarshipId: number,
        scholarshipTypeId: number,
        personId: number,
        amount: number,
        academicYear: string,
        scholarshipName?: string
    ): Promise<DataResponse> {
        const res = await this.requestService.generalRequest("/api/scholarship/scholarshipSave", {
            scholarshipId: scholarshipId,
            scholarshipTypeId: scholarshipTypeId,
            personId: personId,
            amount: amount,
            academicYear: academicYear,
            scholarshipName: scholarshipName
        });
        if (!res) {
            // 当API请求失败时返回默认响应
            return { code: -1, msg: '操作失败', data: null };
        }
        return res as DataResponse;
    }
    
    // 奖学金删除后台数据请求方法
    public async scholarshipDelete(scholarshipId: number): Promise<DataResponse> {
        const res = await this.requestService.generalRequest("/api/scholarship/scholarshipDelete", {
            scholarshipId: scholarshipId,
        });
        if (!res) {
            // 当API请求失败时返回默认响应
            return { code: -1, msg: '操作失败', data: null };
        }
        return res as DataResponse;
    }

    // 竞赛列表获取后台数据请求方法
    public async getCompetitionList(
        personId: number | null,
        competitionTypeId: number | null,
        academicYear?: string
    ): Promise<[]> {
        const res = await this.requestService.generalRequest("/api/competition/getCompetitionList", {
            personId: personId,
            competitionTypeId: competitionTypeId,
            academicYear: academicYear,
        });
        if (!res || !res.data) {
            // 当API请求失败时返回空数组
            return [];
        }
        return res.data as [];
    }

    // 竞赛保存后台数据请求方法
    public async competitionSave(
        competitionId: number,
        competitionTypeId: number,
        personId: number,
        awardLevel: string,
        academicYear: string,
        competitionName?: string
    ): Promise<DataResponse> {
        const res = await this.requestService.generalRequest("/api/competition/competitionSave", {
            competitionId: competitionId,
            competitionTypeId: competitionTypeId,
            personId: personId,
            awardLevel: awardLevel,
            academicYear: academicYear,
            competitionName: competitionName
        });
        if (!res) {
            // 当API请求失败时返回默认响应
            return { code: -1, msg: '操作失败', data: null };
        }
        return res as DataResponse;
    }

    // 竞赛删除后台数据请求方法
    public async competitionDelete(competitionId: number): Promise<DataResponse> {
        const res = await this.requestService.generalRequest("/api/competition/competitionDelete", {
            competitionId: competitionId,
        });
        if (!res) {
            // 当API请求失败时返回默认响应
            return { code: -1, msg: '操作失败', data: null };
        }
        return res as DataResponse;
    }

}