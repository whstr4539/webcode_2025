import { DataResponse } from "~/infrastructure/models/request";
import { OptionItem } from "~/infrastructure/models/base";
import { CourseItem } from "~/domain/models/teaching";
export interface ITeachingService {
    getCourseList(numName: string | null): Promise<CourseItem[]>;
    courseDelete(courseId: number): Promise<DataResponse>;
    courseSave(data: CourseItem): Promise<DataResponse>;
    getStudentItemOptionList(): Promise<OptionItem[]>;
    getCourseItemOptionList(): Promise<OptionItem[]>;
    getScoreList(personId: number | null, courseId: number | null): Promise<[]>;
    scoreSave(scoreId: number | null, personId: number, courseId: number, mark: number): Promise<DataResponse>;
    scoreDelete(scoreId: number): Promise<DataResponse>;
<<<<<<< HEAD
    getScholarshipList(personId: number | null, scholarshipTypeId: number | null, academicYear?: string): Promise<[]>;
    scholarshipSave(scholarshipTypeId: number, personId: number, amount: number, academicYear: string, scholarshipName?: string): Promise<DataResponse>;
    scholarshipDelete(scholarshipId: number): Promise<DataResponse>;
=======
    getScholarshipList(personId: number | null, scholarshipTypeId: number | null, academicYear: string | undefined): Promise<[]>;
    scholarshipDelete(scholarshipTypeId: number): Promise<DataResponse>;
    scholarshipSave(scholarshipTypeId: number, personId: number): Promise<DataResponse>;
>>>>>>> db86993f0e7feaa7cc6b3f94191cda76c41e2787
}