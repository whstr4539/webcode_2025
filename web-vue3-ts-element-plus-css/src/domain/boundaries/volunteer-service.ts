import { DataResponse } from "~/infrastructure/models/request";
import { VolunteerItem } from "~/domain/models/volunteer";

export interface IVolunteerService {
    getVolunteerPageData(
        searchKey: string,
        personId: number,
        activityType: string,
        status: string,
        currentPage: number,
        pageSize: number
    ): Promise<any>;
    volunteerEditSave(data: VolunteerItem): Promise<DataResponse>;
    volunteerDelete(volunteerId: number): Promise<DataResponse>;
    getVolunteerInfo(volunteerId: number): Promise<VolunteerItem>;
}
