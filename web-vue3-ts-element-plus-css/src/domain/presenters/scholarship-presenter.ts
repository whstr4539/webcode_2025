import { ScholarshipData, ScholarshipItem } from "~/domain/models/scholarship";
import { ID_TEACHING_SERVICE, ID_MESSAGE_SERVICE, ID_BASE_SERVICE } from "~/types";
import { IMessageService } from "~/infrastructure/boundaries/message-service";
import { ITeachingService } from "~/domain/boundaries/teaching-service";
import { IBaseService } from "~/infrastructure/boundaries/base-service";
import { inject, injectable } from "inversify";
@injectable()
export class ScholarshipPresenter{
    constructor(
        @inject(ID_MESSAGE_SERVICE) private readonly messageService: IMessageService,
        @inject(ID_TEACHING_SERVICE) private readonly service: ITeachingService,
        @inject(ID_BASE_SERVICE) private readonly baseService: IBaseService
    ) { }
    public async scholarshipInit(): Promise<ScholarshipData> {
        let data = {} as ScholarshipData;
        data.personId = 0;
        data.scholarshipTypeId = 0;
        data.academicYear = '';
        
        // 获取学生列表
        data.studentList = await this.service.getStudentItemOptionList();
        data.studentList.unshift({ id: 0, value: "", title: "请选择" });
        
        // 获取奖学金类型列表 - 使用模拟数据
        data.scholarshipTypeList = [
            { id: 1, value: "1", title: "一等奖学金" },
            { id: 2, value: "2", title: "二等奖学金" },
            { id: 3, value: "3", title: "三等奖学金" },
            
        ];
        data.scholarshipTypeList.unshift({ id: 0, value: "", title: "请选择" });
        
        // 获取学年列表 - 使用模拟数据
        const currentYear = new Date().getFullYear();
        data.academicYearList = [];
        for (let i = 0; i < 5; i++) {
            const year = currentYear - i;
            data.academicYearList.push({
                id: i + 1,
                value: `${year}-${year + 1}`,
                title: `${year}-${year + 1}学年`
            });
        }
        data.academicYearList.unshift({ id: 0, value: "", title: "请选择" });
        
        await this.getScholarshipList(data);
        return data;
    }
    public async getScholarshipList(data: ScholarshipData): Promise<void> {
        try {
            data.dataList = await this.service.getScholarshipList(data.personId, data.scholarshipTypeId, data.academicYear);
            if (!data.dataList) {
                data.dataList = [];
            }
            
            if (data.dataList.length > 0 && data.scholarshipTypeList && data.scholarshipTypeList.length > 0) {
                data.dataList = data.dataList.map(item => {
                    const scholarshipType = data.scholarshipTypeList.find(
                        type => type.id === item.scholarshipTypeId
                    );
                    // 添加 scholarshipName 属性
                    return {
                        ...item,
                        scholarshipName: scholarshipType ? scholarshipType.title : '未知奖学金'
                    };
                });
            }
        } catch (error) {
            console.error("获取奖学金列表失败:", error);
            data.dataList = [];
            this.messageService.error("获取奖学金列表失败");
        }
    }
    public addItem(data: ScholarshipData): ScholarshipItem {
            let item = { personId: 0, scholarshipTypeId: 0, amount: 0, academicYear: '' } as ScholarshipItem;
            return item;
        }
         public editItem(data: ScholarshipData, index: number): ScholarshipItem {
                let item = { ...data.dataList[index] } as ScholarshipItem;
                return item;
            }
            public async itemSubmit(item: ScholarshipItem, data: ScholarshipData): Promise<void> {
                    try {
                        const amount = item.amount || 0;
                        const academicYear = item.academicYear || '';
                        // 获取奖学金名称
                        let scholarshipName = item.scholarshipName || '';
                        if (!scholarshipName && data.scholarshipTypeList && data.scholarshipTypeList.length > 0) {
                            const scholarshipType = data.scholarshipTypeList.find(
                                type => type.id === item.scholarshipTypeId
                            );
                            if (scholarshipType) {
                                scholarshipName = scholarshipType.title;
                            }
                        }
                        // 传递scholarshipId参数，支持更新操作而非创建新记录
                        const res = await this.service.scholarshipSave(item.scholarshipId || 0, item.scholarshipTypeId, item.personId, amount, academicYear, scholarshipName);
                        if (res && res.code == 0) {
                            this.messageService.success("添加修改成功");
                            this.getScholarshipList(data);
                        } else {
                            this.messageService.error(res ? res.msg : "操作失败");
                        }
                    } catch (error) {
                        console.error("保存奖学金数据失败:", error);
                        this.messageService.error("保存失败");
                    }
                }
                async deleteItem(data: ScholarshipData, index: number) {
                        const result = await this.messageService.confirm("确认删除奖学金数据吗?");
                        if (!result) {
                            return;
                        }
                        try {
                            const res = await this.service.scholarshipDelete(data.dataList[index].scholarshipId);
                            if (res && res.code == 0) {
                                this.messageService.success("删除成功");
                                data.dataList.splice(index, 1);
                            } else {
                                this.messageService.error(res ? res.msg : "删除失败");
                            }
                        } catch (error) {
                            console.error("删除奖学金数据失败:", error);
                            this.messageService.error("删除失败");
                        }
                    };
}