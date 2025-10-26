import { DataResponse } from "~/infrastructure/models/request";
import { VolunteerItem } from "~/domain/models/volunteer";
import { IRequestService } from "~/infrastructure/boundaries/request-service";
import { IVolunteerService } from "~/domain/boundaries/volunteer-service";
import { ID_REQUEST_SERVICE } from "~/types";
import { inject, injectable } from "inversify";

@injectable()
export class VolunteerServiceImpl implements IVolunteerService {
    constructor(
        @inject(ID_REQUEST_SERVICE) private readonly requestService: IRequestService
    ) { }

    // 获取志愿服务分页数据
    public async getVolunteerPageData(
        searchKey: string,
        personId: number,
        activityType: string,
        status: string,
        currentPage: number,
        pageSize: number
    ): Promise<any> {
        const res = await this.requestService.generalRequest("/api/volunteer/getVolunteerPageData", {
            searchKey: searchKey,
            personId: personId,
            activityType: activityType,
            status: status,
            currentPage: currentPage,
            pageSize: pageSize
        });
        return res.data;
    }

    // 志愿服务保存后台数据请求方法
    public async volunteerEditSave(data: VolunteerItem): Promise<DataResponse> {
        const res = await this.requestService.generalRequest("/api/volunteer/volunteerEditSave", {
            volunteer: data
        });
        return res as DataResponse;
    }

    // 志愿服务删除后台数据请求方法
    public async volunteerDelete(volunteerId: number): Promise<DataResponse> {
        const res = await this.requestService.generalRequest("/api/volunteer/volunteerDelete", {
            volunteerId: volunteerId,
        });
        return res as DataResponse;
    }

    // 获取志愿服务详情后台数据请求方法
    public async getVolunteerInfo(volunteerId: number): Promise<VolunteerItem> {
        const res = await this.requestService.generalRequest("/api/volunteer/getVolunteerInfo", {
            volunteerId: volunteerId,
        });
        return res.data as VolunteerItem;
    }
}
