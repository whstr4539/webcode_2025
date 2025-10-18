<template>
  <div class="main-view-container">
    <!-- 志愿服务编辑对话框 -->
    <el-dialog v-model="editVisible" :close-on-click-modal="false" width="70%" class="custom-dialog" destroy-on-close>
      <template #header>
        <div class="dialog-header">
          <div class="header-icon">
            <el-icon>
              <Edit />
            </el-icon>
          </div>
          <h3 class="dialog-title">志愿服务信息编辑</h3>
        </div>
      </template>

      <div class="edit-form-container">
        <el-form ref="form" :model="itemData" :rules="formRules" label-width="120px" class="base-table-edit-form">
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item label="学号" prop="studentNum">
                <el-input v-model="itemData.studentNum" placeholder="请输入学号" class="form-input" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="姓名" prop="studentName">
                <el-input v-model="itemData.studentName" placeholder="请输入姓名" class="form-input" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item label="活动名称" prop="activityName">
                <el-input v-model="itemData.activityName" placeholder="请输入活动名称" class="form-input" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="活动类型">
                <el-select v-model="itemData.activityType" style="width: 100%" class="form-select">
                  <el-option v-for="item in data.activityTypeList" :key="item.value" :value="item.value"
                    :label="item.title" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item label="组织单位">
                <el-input v-model="itemData.organization" placeholder="请输入组织单位" class="form-input" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="活动地点">
                <el-input v-model="itemData.location" placeholder="请输入活动地点" class="form-input" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item label="开始时间">
                <el-date-picker v-model="itemData.startTime" type="datetime" style="width: 100%;" placeholder="选择开始时间"
                  class="form-date" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="结束时间">
                <el-date-picker v-model="itemData.endTime" type="datetime" style="width: 100%;" placeholder="选择结束时间"
                  class="form-date" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item label="服务时长(小时)">
                <el-input-number v-model="itemData.duration" :min="0" :precision="1" style="width: 100%"
                  class="form-input" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="状态">
                <el-select v-model="itemData.status" style="width: 100%" class="form-select">
                  <el-option v-for="item in data.statusList" :key="item.value" :value="item.value"
                    :label="item.title" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="16">
            <el-col :span="24">
              <el-form-item label="活动描述">
                <el-input v-model="itemData.description" type="textarea" :rows="4" placeholder="请输入活动描述"
                  class="form-textarea" />
              </el-form-item>
            </el-col>
          </el-row>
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
            添加记录
          </el-button>
        </div>
        <div class="action-right">
          <div class="search-group">
            <el-input v-model="data.searchKey" placeholder="请输入学号、姓名或活动名称" class="search-input">
              <template #prepend>搜索关键词</template>
            </el-input>
            <el-button type="primary" @click="doQuery()" class="search-btn">
              <el-icon>
                <Search />
              </el-icon>
              查询
            </el-button>
            <el-button type="warning" @click="doExport()" class="export-btn">
              <el-icon>
                <Download />
              </el-icon>
              导出
            </el-button>
          </div>
        </div>
      </div>

      <!-- 数据表格 -->
      <div class="table-container">
        <el-table :data="data.dataList" stripe class="base-table-table">
          <el-table-column label="序号" width="70" fixed>
            <template v-slot="scope">
              <div class="sequence-number">
                {{ scope.$index + 1 }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" fixed="right">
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
          <el-table-column prop="studentName" label="姓名" width="80" />
          <el-table-column prop="activityName" label="活动名称" width="200" show-overflow-tooltip />
          <el-table-column prop="activityTypeName" label="活动类型" width="120" />
          <el-table-column prop="organization" label="组织单位" width="180" show-overflow-tooltip />
          <el-table-column prop="location" label="活动地点" width="150" show-overflow-tooltip />
          <el-table-column prop="startTime" label="开始时间" width="160" />
          <el-table-column prop="endTime" label="结束时间" width="160" />
          <el-table-column prop="duration" label="服务时长(小时)" width="120" align="center" />
          <el-table-column prop="statusName" label="状态" width="100" />
          <el-table-column prop="description" label="活动描述" show-overflow-tooltip />
        </el-table>

        <!-- 分页器 -->
        <div class="pagination-container">
          <el-pagination size="default" background :total="data.pagination.total"
            :current-page="data.pagination.currentPage" :page-size="data.pagination.pageSize"
            @current-change="handleChangePage" layout="total, prev, pager, next, jumper" class="custom-pagination" />
        </div>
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
  Star, Edit, Delete, Plus, Search, Download,
  Check, Close
} from '@element-plus/icons-vue'

const presenter = container.get<VolunteerPresenter>(ID_VOLUNTEER_PRESENTER);
let data = ref<VolunteerData>({ pagination: {} } as VolunteerData);
let itemData = ref<VolunteerItem>({} as VolunteerItem);
let editVisible = ref(false);
let form = ref<FormInstance>();

// 表单验证规则
const formRules = {
  studentNum: [
    { required: true, message: '请输入学号', trigger: 'blur' }
  ],
  studentName: [
    { required: true, message: '请输入姓名', trigger: 'blur' }
  ],
  activityName: [
    { required: true, message: '请输入活动名称', trigger: 'blur' }
  ]
};

// 监听对话框显示状态，重置表单验证
watch(editVisible, (newVal) => {
  if (!newVal && form.value) {
    form.value.clearValidate();
  }
});

presenter.volunteerInit().then((res) => {
  data.value = res;
});

const handleChangePage = async (val: number) => {
  data.value.pagination.currentPage = val;
  await presenter.getVolunteerDataPage(data.value);
};

const doQuery = async () => {
  data.value.pagination.currentPage = 1;
  await presenter.getVolunteerDataPage(data.value);
};

const doExport = async () => {
  await presenter.doExport(data.value);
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
  console.log('=== 开始提交表单 ===');
  console.log('表单引用:', form.value);
  console.log('当前数据:', itemData.value);
  
  if (!form.value) {
    console.log('表单引用为空，无法提交');
    return;
  }
  
  try {
    console.log('开始表单验证...');
    // Element Plus的validate()方法验证成功时不会抛出错误，失败时会抛出错误
    await form.value.validate();
    console.log('表单验证通过，准备提交数据:', itemData.value);
    
    // 验证通过，提交数据
    console.log('调用presenter.itemSubmit...');
    await presenter.itemSubmit(itemData.value, data.value);
    console.log('数据提交成功');
    editVisible.value = false;
    console.log('对话框已关闭');
  } catch (error) {
    // 验证失败，Element Plus会自动显示错误信息
    console.log('表单验证失败:', error);
  }
};

const deleteItem = async (index: number) => {
  await presenter.deleteItem(data.value, index);
};
</script>

<style lang="scss" scoped>
.main-view-container {
  height: 100%;
  background-color: #f5f7fa;
}

.main-content {
  padding: 20px;
  height: 100%;
}

.page-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.header-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-icon .el-icon {
  color: white;
  font-size: 20px;
}

.page-title {
  color: white;
  font-size: 24px;
  font-weight: 600;
  margin: 0;
}

.action-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: white;
  padding: 16px 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.search-group {
  display: flex;
  gap: 12px;
  align-items: center;
}

.search-input {
  width: 300px;
}

.table-container {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.pagination-container {
  padding: 20px;
  display: flex;
  justify-content: center;
}

/* 按钮样式 */
.action-btn {
  border-radius: 6px;
  font-weight: 500;
}

.table-btn {
  border-radius: 4px;
  margin: 0 2px;
}

.delete-btn {
  background-color: #f56c6c;
  border-color: #f56c6c;
}

.delete-btn:hover {
  background-color: #e65c5c;
  border-color: #e65c5c;
}

/* 对话框样式 */
.dialog-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.dialog-title {
  margin: 0;
  color: #303133;
}

.edit-form-container {
  padding: 20px 0;
}

.form-input,
.form-select,
.form-date,
.form-textarea {
  border-radius: 6px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
