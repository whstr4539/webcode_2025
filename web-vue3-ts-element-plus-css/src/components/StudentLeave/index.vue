<template>
    <div class="main-view-container">
        <!-- 请假审批对话框 -->
        <el-dialog v-model="editVisible" :close-on-click-modal="false" width="60%" class="custom-dialog"
            destroy-on-close>
            <template #header>
                <div class="dialog-header">
                    <div class="header-icon">
                        <el-icon>
                            <Document />
                        </el-icon>
                    </div>
                    <h3 class="dialog-title">请假信息编辑</h3>
                </div>
            </template>

            <div class="edit-form-container">
                <el-form ref="form" :model="itemData" class="base-table-edit-form" label-width="100px">
                    <el-form-item label="请假时间">
                        <el-date-picker v-model="itemData.leaveDate" type="date" style="width: 100%;" placeholder="选择请假时间"
                      class="form-date" />
                    </el-form-item>
                    <el-form-item label="申请学生">
                       <el-select v-model="itemData.studentId" placeholder="请选择申请学生" class="form-select">
                            <el-option v-for="item in studentOptions" :key="item.id" :value="item.id"
                                :label="item.title" />
                        </el-select>
                    </el-form-item>
                    <el-form-item label="请假理由">
                        <el-input v-model="itemData.reason" placeholder="请输入请假理由" class="form-input" />
                    </el-form-item>
                    <el-form-item label="任课老师">
                        <el-select v-model="itemData.teacherId" placeholder="请选择任课老师" class="form-select">
                            <el-option v-for="item in data.teacherList" :key="item.id" :value="item.id"
                                :label="item.title" />
                        </el-select>
                    </el-form-item>
                </el-form>
            </div>

            <template #footer>
                <div class="dialog-footer">
                    <el-button type="primary" @click="itemSubmit()" class="action-btn success-btn">
                        <el-icon>
                            <Message />
                        </el-icon>
                        申请
                    </el-button>
                    <el-button type="success" @click="itemSave()" class="action-btn success-btn">
                        <el-icon>
                            <Check />
                        </el-icon>
                        保存
                    </el-button>
                    <el-button type="info" plain @click="editVisible = false" class="action-btn cancel-btn">
                        <el-icon>
                            <Close />
                        </el-icon>
                        取消
                    </el-button>
                </div>
            </template>
        </el-dialog>
        <el-dialog v-model="checkVisible" :close-on-click-modal="false" width="60%" class="custom-dialog"
            destroy-on-close>
            <template #header>
                <div class="dialog-header">
                    <div class="header-icon">
                        <el-icon>
                            <Document />
                        </el-icon>
                    </div>
                    <h3 class="dialog-title">更多信息</h3>
                </div>
            </template>

            <div class="edit-form-container">
                <el-table :data="[itemData]" stripe class="base-table-table">
                  <el-table-column prop="stateName" label="状态" width="180" />
                  <el-table-column prop="teacherComment" label="老师评价" width="400" />
                  <el-table-column prop="adminComment" label="管理员评价" width="400" />
                </el-table>
            </div>
            <template #footer>
                <div class="dialog-footer">
                    <el-button type="info" plain @click="checkVisible = false" class="action-btn cancel-btn">
                        <el-icon>
                            <Close />
                        </el-icon>
                        关闭
                    </el-button>
                </div>
            </template>
        </el-dialog>
        <el-dialog v-model="processVisible" :close-on-click-modal="false" width="60%" class="custom-dialog"
            destroy-on-close>
            <template #header>
                <div class="dialog-header">
                    <div class="header-icon">
                        <el-icon>
                            <Document />
                        </el-icon>
                    </div>
                    <h3 class="dialog-title">评价</h3>
                </div>
            </template>

            <div class="edit-form-container">
                <el-form ref="form" :model="itemData" class="base-table-edit-form" label-width="100px">
                    <el-form-item label="老师评价" prop="teacherComment" v-if="isTeacherRole">
                        <el-input v-model="itemData.teacherComment" placeholder="请输入老师评价" class="form-input" />
                    </el-form-item>
                    <el-form-item label="管理员评价" prop="adminComment" v-if="isAdminRole">
                        <el-input v-model="itemData.adminComment" placeholder="请输入管理员评价" class="form-input" />
                    </el-form-item>
                </el-form>
            </div>
            <template #footer>
                <div class="dialog-footer">
                    <el-button type="success" @click="itemSubmit2()" class="action-btn success-btn">
                        <el-icon>
                            <Check />
                        </el-icon>
                        提交
                    </el-button>
                    <el-button type="info" plain @click="processVisible = false" class="action-btn cancel-btn">
                        <el-icon>
                            <Close />
                        </el-icon>
                        关闭
                    </el-button>
                </div>
            </template>
        </el-dialog>

        <!-- 主要内容区域 -->
        <div class="main-content">
            <!-- 页面头部 -->
            <div class="page-header">
                <div class="header-content">
                    <div class="header-icon">
                        <el-icon>
                            <Document />
                        </el-icon>
                    </div>
                    <h2 class="page-title">请假管理</h2>
                </div>
            </div>

            <!-- 操作栏 -->
            <div class="action-bar">
                <div class="action-left">
                    <el-button type="success" @click="addItem()" class="action-btn add-btn" v-if="isStudentRole">
                        <el-icon>
                            <Plus />
                        </el-icon>
                        添加申请
                    </el-button>
                </div>
                <div class="action-right">
                    <div class="search-group" v-if="!isStudentRole">
                        <el-input v-model="data.search" placeholder="请输入学号或学生姓名" class="search-input">
                            <template #prepend>学号或学生姓名</template>
                        </el-input>
                        <el-button type="primary" @click="doQuery()" class="search-btn">
                            <el-icon>
                                <Search />
                            </el-icon>
                            查询
                        </el-button>
                    </div>
                </div>
            </div>

            <!-- 数据表格 -->
            <div class="table-container">
                <el-table :data="data.dataList" stripe class="base-table-table">
                    <el-table-column label="序号" width="70">
                        <template v-slot="scope">
                            <div class="sequence-number">
                                {{ scope.$index + 1 }}
                            </div>
                        </template>
                    </el-table-column>
                    <el-table-column label="操作" width="180">
                        <template v-slot="scope">
                            <div class="table-actions">
                                <el-button type="primary" size="small" @click="editItem(scope.$index)"
                                    class="table-btn" v-if="isStudentRole">
                                    <el-icon>
                                        <Edit />
                                    </el-icon>
                                    编辑
                                </el-button>
                                <el-button type="danger" size="small" @click="deleteItem(scope.$index)"
                                    class="table-btn delete-btn" v-if="isStudentRole">
                                    <el-icon>
                                        <Delete />
                                    </el-icon>
                                    删除
                                </el-button>
                                 <el-button type="success" size="small" @click="okItem(scope.$index)"
                                    class="table-btn" v-if="!isStudentRole">
                                    <el-icon>
                                        <Check />
                                    </el-icon>
                                    通过
                                </el-button>
                                 <el-button type="danger" size="small" @click="noItem(scope.$index)"
                                    class="table-btn delete-btn" v-if="!isStudentRole">
                                    <el-icon>
                                        <Delete />
                                    </el-icon>
                                    不通过
                                </el-button>
                            </div>
                        </template>
                    </el-table-column>
                    <el-table-column prop="studentNum" label="学号" width="140" />
                    <el-table-column prop="studentName" label="学生姓名" width="200" show-overflow-tooltip />
                    <el-table-column label="请假时间" width="200" show-overflow-tooltip>
                      <template #default="scope">
                        {{ formatDate(scope.row.leaveDate) }}
                      </template>
                    </el-table-column>
                    <el-table-column prop="teacherName" label="任课老师" width="200" show-overflow-tooltip />
                    <el-table-column prop="stateName" label="状态" width="200" show-overflow-tooltip />
                    <el-table-column label="详情" width="100">
                        <template v-slot="scope">
                            <div class="table-actions">
                                <el-button type="info" size="small" @click="checkItem(scope.$index)"
                                    class="table-btn">
                                    <el-icon>
                                        <Share />
                                    </el-icon>
                                    详情
                                </el-button>
                            </div>
                        </template>
                    </el-table-column>
                </el-table>
            </div>
        </div>
    </div>
</template>
<script lang="ts" setup name="StudentLeave">
import type { StudentLeaveData, StudentLeaveItem } from "~/domain/models/approve";
import { container } from '~/inverfiy.config';
import { ID_STUDENT_LEAVE_PRESENTER, ID_MESSAGE_SERVICE } from '~/types';
import { StudentLeavePresenter } from "~/domain/presenters/student-leave-presenter";
import { IMessageService } from "~/infrastructure/boundaries/message-service";
import { useAppStore } from "~/stores/app";
import { ref, computed } from "vue";
import {
    Document, Edit, Delete, Plus, Search,
    Check, Close
} from '@element-plus/icons-vue'
import { da } from "element-plus/es/locale";
const presenter = container.get<StudentLeavePresenter>(ID_STUDENT_LEAVE_PRESENTER);
let data = ref<StudentLeaveData>({} as StudentLeaveData);
let itemData = ref<StudentLeaveItem>({} as StudentLeaveItem);
let editVisible = ref(false);
let checkVisible = ref(false);
let processVisible = ref(false);
const appStore = useAppStore();
const currentUser = computed(() => appStore.userInfo);
const isStudentRole = computed(() => currentUser.value.role === 'ROLE_STUDENT');
const isAdminRole = computed(() => currentUser.value.role === 'ROLE_ADMIN');
const isTeacherRole = computed(() => currentUser.value.role === 'ROLE_TEACHER');

// 计算属性：过滤学生选项，如果是学生角色则只显示自己
const studentOptions = computed(() => {
    if (isStudentRole.value) {
        // 如果是学生角色，只显示当前登录学生
        return data.value.studentList.filter(student => student.id === currentUser.value.id);
    } else {
        // 如果不是学生角色（如管理员），显示所有学生
        return data.value.studentList;
    }
});
presenter.LeaveInit().then((res) => {
    data.value = res;
    if (isStudentRole.value) {
        // 查找当前用户在学生列表中的ID
        const currentUserStudent = data.value.studentList.find(student => student.id === currentUser.value.id);
        if (currentUserStudent) {
            // 设置默认学生ID为当前用户ID
            itemData.value.studentId = currentUser.value.id;
        }
    }
});
const doQuery = async () => {
    await presenter.getLeaveList(data.value);
};
const addItem = async () => {
    itemData.value = presenter.addItem(data.value);
    if (isStudentRole.value) {
        itemData.value.studentId = currentUser.value.id;
    }
    editVisible.value = true;
};
// 添加日期格式化函数
const formatDate = (date: string | Date): string => {
  if (!date) return '';
  
  // 如果是字符串且已经格式化过，直接返回
  if (typeof date === 'string' && !date.includes('T') && !date.includes('Z')) {
    return date;
  }
  
  // 如果是字符串但包含时间信息，只取日期部分
  if (typeof date === 'string') {
    return date.split('T')[0];
  }
  
  // 如果是Date对象，格式化为YYYY-MM-DD
  if (date instanceof Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  
  return String(date);
};

// 修改editItem方法
const editItem = async (index: number) => {
    const item = presenter.editItem(data.value, index);
    // 确保日期格式正确
    if (item.leaveDate) {
        item.leaveDate = formatDate(item.leaveDate);
    }
    itemData.value = item;
    editVisible.value = true;
};
// 添加checkItem方法
const checkItem = async (index: number) => {
    itemData.value = presenter.editItem(data.value, index);
    checkVisible.value = true;
};

// 修改itemSubmit方法
const itemSubmit = async () => {
    // 确保提交前日期格式正确
    if (itemData.value.leaveDate) {
        itemData.value.leaveDate = formatDate(itemData.value.leaveDate);
    }
    if(itemData.value.state==0)itemData.value.state = 1;
    await presenter.itemSubmit(itemData.value, data.value,1);
    editVisible.value = false;
};
const itemSubmit2 = async () => {
    await presenter.itemSubmit2(itemData.value, data.value,itemData.value.state);
    processVisible.value = false;
};
const itemSave = async () => {
    await presenter.itemSubmit(itemData.value, data.value,0);
    editVisible.value = false;
};
const deleteItem = async (index: number) => {
    await presenter.deleteItem(data.value, index);
};

// 添加okItem方法
const okItem = async (index: number) => {
    itemData.value={...data.value.dataList[index]};
    itemData.value.state = 2;
    await presenter.okItem(data.value, index,2);
    processVisible.value = true;
};
// 添加noItem方法
const noItem = async (index: number) => {
    itemData.value={...data.value.dataList[index]};
    itemData.value.state = 3;
    await presenter.noItem(data.value, index,3);
    processVisible.value = true;
};
</script>

<style lang="scss" scoped></style>