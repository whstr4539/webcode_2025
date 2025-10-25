<template>
  <div class="main-view-container">
    <!-- 志愿服务编辑对话框 -->
    <el-dialog v-model="editVisible" :close-on-click-modal="false" width="50%" class="custom-dialog" destroy-on-close>
      <template #header>
        <div class="dialog-header">
          <div class="header-icon">
            <el-icon>
              <Star />
            </el-icon>
          </div>
          <h3 class="dialog-title">志愿服务信息编辑</h3>
        </div>
      </template>

      <div class="edit-form-container">
        <el-form ref="form" :model="itemData" :rules="formRules" class="base-table-edit-form" label-width="100px">
          <el-form-item label="学生" prop="personId">
            <el-select v-model="itemData.personId" placeholder="请选择学生" class="form-select" :disabled="itemData.volunteerId !== null">
              <el-option v-for="item in data.studentList" :key="item.id" :value="item.id" :label="formatStudentLabel(item)" />
            </el-select>
          </el-form-item>
          
          <!-- 学生信息显示区域 -->
          <div v-if="itemData.personId && itemData.personId > 0" class="student-info-display">
            <div class="info-row">
              <span class="info-label">学号：</span>
              <span class="info-value">{{ itemData.studentNum || '-' }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">姓名：</span>
              <span class="info-value">{{ itemData.studentName || '-' }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">班级：</span>
              <span class="info-value">{{ itemData.className || '-' }}</span>
            </div>
          </div>

          <el-form-item label="活动名称" prop="activityName">
            <el-input v-model="itemData.activityName" placeholder="请输入活动名称" class="form-input" />
          </el-form-item>
          <el-form-item label="组织单位" prop="organization">
            <el-input v-model="itemData.organization" placeholder="请输入组织单位" class="form-input" />
          </el-form-item>
          <el-form-item label="活动地点" prop="location">
            <el-input v-model="itemData.location" placeholder="请输入活动地点" class="form-input" />
          </el-form-item>
          <el-form-item label="开始时间" prop="startTime">
            <el-date-picker v-model="itemData.startTime" type="datetime" style="width: 100%;" placeholder="选择开始时间" class="form-date" />
          </el-form-item>
          <el-form-item label="结束时间" prop="endTime">
            <el-date-picker v-model="itemData.endTime" type="datetime" style="width: 100%;" placeholder="选择结束时间" class="form-date" />
          </el-form-item>
          <el-form-item label="服务时长(小时)" prop="duration">
            <el-input-number v-model="itemData.duration" :min="0" :precision="1" style="width: 100%" class="form-input" />
          </el-form-item>
          <el-form-item label="活动描述">
            <el-input v-model="itemData.description" type="textarea" :rows="4" placeholder="请输入活动描述" class="form-textarea" />
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button type="success" @click="itemSubmit()" class="action-btn success-btn">
            <el-icon>
              <Check />
            </el-icon>
            提交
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

    <!-- 主要内容区域 -->
    <div class="main-content">
      <!-- 页面头部 -->
      <div class="page-header">
        <div class="header-content">
          <div class="header-icon">
            <el-icon>
              <Star />
            </el-icon>
          </div>
          <h2 class="page-title">志愿服务管理</h2>
        </div>
      </div>

      <!-- 操作栏 -->
      <div class="action-bar">
        <div class="action-left">
          <el-button type="success" @click="addItem()" class="action-btn add-btn">
            <el-icon>
              <Plus />
            </el-icon>
            添加志愿服务
          </el-button>
        </div>
          <div class="action-right">
            <div class="search-group">
              <div class="filter-item">
                <span class="filter-label">学生</span>
                <el-select v-model="data.personId" placeholder="请选择学生" class="filter-select">
                  <el-option v-for="item in data.studentList" :key="item.id" :value="item.id" :label="item.title" />
                </el-select>
              </div>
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
                <el-button type="primary" size="small" @click="editItem(scope.$index)" class="table-btn">
                  <el-icon>
                    <Edit />
                  </el-icon>
                  编辑
                </el-button>
                <el-button type="danger" size="small" @click="deleteItem(scope.$index)" class="table-btn delete-btn">
                  <el-icon>
                    <Delete />
                  </el-icon>
                  删除
                </el-button>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="studentNum" label="学号" width="140" />
          <el-table-column prop="studentName" label="姓名" width="100" />
          <el-table-column prop="className" label="班级" width="200" show-overflow-tooltip />
          <el-table-column prop="activityName" label="活动名称" width="200" show-overflow-tooltip />
          <el-table-column prop="organization" label="组织单位" width="180" show-overflow-tooltip />
          <el-table-column prop="location" label="活动地点" width="150" show-overflow-tooltip />
          <el-table-column prop="startTime" label="开始时间" width="160" />
          <el-table-column prop="endTime" label="结束时间" width="160" />
          <el-table-column prop="duration" label="服务时长(小时)" width="120" align="center">
            <template v-slot="scope">
              <el-tag v-if="scope.row.duration > 0" type="primary" size="small" class="duration-tag">
                {{ scope.row.duration }}h
              </el-tag>
              <span v-else>-</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup name="Volunteer">
import type { VolunteerData, VolunteerItem } from "~/domain/models/volunteer";
import { container } from '~/inverfiy.config';
import { ID_VOLUNTEER_PRESENTER } from '~/types';
import { VolunteerPresenter } from "~/domain/presenters/volunteer-presenter";
import { ref, watch } from "vue";
import type { FormInstance } from 'element-plus';
import {
  Star, Edit, Delete, Plus, Search,
  Check, Close
} from '@element-plus/icons-vue'

const presenter = container.get<VolunteerPresenter>(ID_VOLUNTEER_PRESENTER);
let data = ref<VolunteerData>({} as VolunteerData);
let itemData = ref<VolunteerItem>({} as VolunteerItem);
let editVisible = ref(false);
let form = ref<FormInstance>();

// 表单验证规则
const formRules = {
  personId: [
    { required: true, message: '请选择学生', trigger: 'change' }
  ],
  activityName: [
    { required: true, message: '请输入活动名称', trigger: 'blur' }
  ],
  organization: [
    { required: true, message: '请输入组织单位', trigger: 'blur' }
  ],
  location: [
    { required: true, message: '请输入活动地点', trigger: 'blur' }
  ],
  startTime: [
    { required: true, message: '请选择开始时间', trigger: 'change' }
  ],
  endTime: [
    { required: true, message: '请选择结束时间', trigger: 'change' }
  ],
  duration: [
    { required: true, message: '请输入服务时长', trigger: 'blur' },
    { type: 'number' as const, min: 0, message: '服务时长不能小于0', trigger: 'blur' }
  ]
};

// 监听学生选择变化，自动更新学生信息
watch(() => itemData.value.personId, async (newPersonId) => {
  if (newPersonId && newPersonId > 0) {
    try {
      const studentInfo = await presenter.getStudentInfo(newPersonId);
      itemData.value.studentNum = studentInfo.studentNum;
      itemData.value.studentName = studentInfo.studentName;
      itemData.value.className = studentInfo.className;
    } catch (error) {
      console.error('获取学生信息失败:', error);
    }
  } else {
    // 清空学生信息
    itemData.value.studentNum = '';
    itemData.value.studentName = '';
    itemData.value.className = '';
  }
});

// 监听对话框显示状态，重置表单验证
watch(editVisible, (newVal) => {
  if (!newVal && form.value) {
    form.value.clearValidate();
  }
});

presenter.volunteerInit().then((res) => {
  data.value = res;
});

const doQuery = async () => {
  await presenter.getVolunteerDataPage(data.value);
};

const addItem = async () => {
  itemData.value = presenter.addItem(data.value);
  editVisible.value = true;
};

const editItem = async (index: number) => {
  itemData.value = await presenter.editItem(data.value, index);
  editVisible.value = true;
};

const itemSubmit = async () => {
  if (!form.value) {
    return;
  }
  
  try {
    await form.value.validate();
    await presenter.itemSubmit(itemData.value, data.value);
    editVisible.value = false;
  } catch (error) {
    // 验证失败，Element Plus会自动显示错误信息
  }
};

const deleteItem = async (index: number) => {
  await presenter.deleteItem(data.value, index);
};

// 格式化学生标签显示，确保学号和姓名分离
const formatStudentLabel = (student: any) => {
  if (!student || student.id === 0) {
    return student?.title || '请选择';
  }
  
  // 解析学生信息格式，确保正确显示姓名
  const title = student.title || '';
  const parts = title.split('-');
  
  if (parts.length >= 2) {
    // 格式：学号-姓名 或 学号-姓名-班级
    return parts[1]?.trim() || parts[0]?.trim() || title;
  } else {
    // 其他格式，直接显示标题
    return title;
  }
};

</script>

<style lang="scss" scoped>
/* 服务时长标签样式 */
.duration-tag {
  font-weight: 600;
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 6px;
  background-color: #e6f7ff;
  color: #1890ff;
  border: 1px solid #91d5ff;
}

/* 表格操作按钮样式 */
.table-actions {
  display: flex;
  gap: 8px;
}

.table-btn {
  font-size: 12px;
  padding: 6px 12px;
}

.delete-btn {
  background-color: #f56c6c;
  border-color: #f56c6c;
}

.delete-btn:hover {
  background-color: #e64c4c;
  border-color: #e64c4c;
}

/* 序号样式 */
.sequence-number {
  text-align: center;
  font-weight: 600;
  color: #606266;
}

/* 操作栏样式 */
.action-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding: 16px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.action-left {
  display: flex;
  gap: 12px;
}

.action-right {
  display: flex;
  gap: 16px;
}

.search-group {
  display: flex;
  gap: 12px;
  align-items: center;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-label {
  font-size: 14px;
  color: #606266;
  white-space: nowrap;
}

.filter-select {
  width: 160px;
}

.search-btn {
  margin-left: 8px;
}

/* 表格容器样式 */
.table-container {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

/* 页面头部样式 */
.page-header {
  margin-bottom: 16px;
  padding: 16px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.header-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background-color: #409eff;
  border-radius: 8px;
  color: white;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

/* 对话框样式 */
.dialog-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.dialog-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.edit-form-container {
  padding: 20px 0;
}

.form-select,
.form-input,
.form-date,
.form-textarea {
  width: 100%;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
}

.add-btn {
  background-color: #67c23a;
  border-color: #67c23a;
}

.add-btn:hover {
  background-color: #5daf34;
  border-color: #5daf34;
}

.success-btn {
  background-color: #67c23a;
  border-color: #67c23a;
}

.success-btn:hover {
  background-color: #5daf34;
  border-color: #5daf34;
}

.cancel-btn {
  color: #606266;
  border-color: #dcdfe6;
}

.cancel-btn:hover {
  color: #409eff;
  border-color: #409eff;
}

/* 学生信息显示区域样式 */
.student-info-display {
  margin: 16px 0;
  padding: 16px;
  background-color: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.info-row {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.info-row:last-child {
  margin-bottom: 0;
}

.info-label {
  font-weight: 600;
  color: #495057;
  min-width: 60px;
}

.info-value {
  color: #212529;
  font-weight: 500;
}
</style>
