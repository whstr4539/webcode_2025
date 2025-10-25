import { CompetitionData, CompetitionItem } from '~/domain/models/competition';
import { ID_TEACHING_SERVICE, ID_MESSAGE_SERVICE } from '~/types';
import { IMessageService } from '~/infrastructure/boundaries/message-service';
import { ITeachingService } from '~/domain/boundaries/teaching-service';
import { inject, injectable } from 'inversify';

@injectable()
export class CompetitionPresenter {
    constructor(
        @inject(ID_MESSAGE_SERVICE) private readonly messageService: IMessageService,
        @inject(ID_TEACHING_SERVICE) private readonly service: ITeachingService
    ) { }
  
    public async competitionInit(): Promise<CompetitionData> {
        let data = {} as CompetitionData;
        data.personId = 0;
        data.competitionTypeId = 0;
        data.academicYear = '';
        data.semester = '';
        data.status = 0;
        data.dataList = [];
        data.studentList = [];
        data.competitionTypeList = [];
        data.academicYearList = [];
        data.semesterList = [];
        data.statusList = [];
        
        try {
            // 获取学生列表
            data.studentList = await this.service.getStudentItemOptionList();
            data.studentList.unshift({ id: 0, value: "0", title: "请选择" });
            
            // 获取学年列表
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
            
            // 添加"请选择"选项
            data.academicYearList.unshift({ id: 0, value: "", title: "请选择" });
            
            // 竞赛类型列表
            data.competitionTypeList = [
                // 数学类竞赛
                { id: 1, value: "1", title: "数学类" },
                // 计算机类竞赛
                { id: 2, value: "2", title: "计算机类" },
                // 英语类竞赛
                { id: 3, value: "3", title: "英语类" },
                // 创业创新类竞赛
                { id: 4, value: "4", title: "创新创业类" },
            ];
            data.competitionTypeList.unshift({ id: 0, value: "0", title: "请选择" });
            
            // 获奖等级列表
            data.awardLevelList = [
                { id: 1, value: "国家级", title: "国家级" },
                { id: 2, value: "省级", title: "省级" },
                { id: 3, value: "校级", title: "校级" }
            ];
            data.awardLevelList.unshift({ id: 0, value: "", title: "请选择" });
            
            // 学期列表
            data.semesterList = [];
            data.semesterList.unshift({ id: 0, value: "", title: "请选择" });
            
            
        } catch (error) {
            console.error('初始化竞赛数据失败:', error);
            this.messageService.error("初始化竞赛数据失败");
        }
        
        return data;
    }
  
    public async getCompetitionList(data: CompetitionData): Promise<void> {
        try {
            const result = await this.service.getCompetitionList(
                data.personId || null,
                data.competitionTypeId || null,
                data.academicYear
            );
            
            // 转换数据并建立竞赛名称映射
            if (Array.isArray(result)) {
                const competitionMap = new Map<number, string>();
                data.competitionTypeList.forEach(item => {
                    competitionMap.set(Number(item.value), item.title);
                });
                
                data.dataList = result.map((item: any) => ({
                    competitionId: item.competitionId || 0,
                    personId: item.personId || 0,
                    competitionTypeId: item.competitionTypeId || 0,
                    studentNum: item.studentNum || '',
                    studentName: item.studentName || '',
                    className: item.className || '',
                    awardLevel: item.awardLevel || '',
                    academicYear: item.academicYear || '',
                    competitionName: item.competitionName || competitionMap.get(item.competitionTypeId || 0) || ''
                }));
            } else {
                data.dataList = [];
            }
        } catch (error) {
            console.error('获取竞赛列表失败:', error);
            data.dataList = [];
            this.messageService.error("获取竞赛列表失败");
        }
    }
  
    public addItem(data: CompetitionData): CompetitionItem {
            let item = { competitionId: 0, personId: 0, competitionTypeId: 0, awardLevel: '', academicYear: '' } as CompetitionItem;
            return item;
        }
        
        public editItem(data: CompetitionData, index: number): CompetitionItem {
                let item = { ...data.dataList[index] } as CompetitionItem;
                return item;
            }
  
    public async itemSubmit(item: CompetitionItem, data: CompetitionData): Promise<void> {
                    try {
                        const awardLevel = item.awardLevel || '';
                        const academicYear = item.academicYear || '';
                        // 获取竞赛名称
                        let competitionName = item.competitionName || '';
                        if (!competitionName && data.competitionTypeList && data.competitionTypeList.length > 0) {
                            const competition = data.competitionTypeList.find(
                                t => Number(t.value) === item.competitionTypeId
                            );
                            if (competition) {
                                competitionName = competition.title;
                            }
                        }
                        // 参数顺序：competitionId, competitionTypeId, personId, awardLevel, academicYear, competitionName
                        const res = await this.service.competitionSave(item.competitionId || 0, item.competitionTypeId, item.personId, awardLevel, academicYear, competitionName);
                        if (res && res.code == 0) {
                            this.messageService.success("添加修改成功");
                            await this.getCompetitionList(data);
                        } else {
                            this.messageService.error(res ? res.msg : "操作失败");
                        }
                    } catch (error) {
                        console.error("保存竞赛数据失败:", error);
                        this.messageService.error("保存失败");
                    }
                }
                
                async deleteItem(data: CompetitionData, index: number) {
                        const result = await this.messageService.confirm("确认删除竞赛数据吗?");
                        if (!result) {
                            return;
                        }
                        try {
                            const res = await this.service.competitionDelete(data.dataList[index].competitionId);
                            if (res && res.code == 0) {
                                this.messageService.success("删除成功");
                                data.dataList.splice(index, 1);
                            } else {
                                this.messageService.error(res ? res.msg : "删除失败");
                            }
                        } catch (error) {
                            console.error("删除竞赛数据失败:", error);
                            this.messageService.error("删除失败");
                        }
                    };
}