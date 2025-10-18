<template>
  <div class="main-view-container">
    <!-- 奖学金编辑对话框 -->
    <el-dialog v-model="editVisible" :close-on-click-modal="false" width="50%" class="custom-dialog"
      destroy-on-close>
      <template #header>
        <div class="dialog-header">
          <div class="header-icon">
            <el-icon>
              <Money />
            </el-icon>
          </div>
          <h3 class="dialog-title">奖学金信息编辑</h3>
        </div>
      </template>

      <div class="edit-form-container">
        <el-form ref="form" :model="itemData" class="base-table-edit-form" label-width="100px">
          <el-form-item label="学生">
            <el-select v-model="itemData.personId" placeholder="请选择学生" class="form-select" :disabled="itemData.scholarshipId > 0">
              <el-option v-for="item in data.studentList" :key="item.id" :value="item.id"
                :label="item.title" />
            </el-select>
          </el-form-item>
          <el-form-item label="奖学金类型">
            <el-select v-model="itemData.scholarshipTypeId" placeholder="请选择奖学金类型" class="form-select">
              <el-option v-for="item in data.scholarshipTypeList" :key="item.id" :value="item.id"
                :label="item.title" />
            </el-select>
          </el-form-item>
          <el-form-item label="学年">
            <el-select v-model="itemData.academicYear" placeholder="请选择学年" class="form-select">
              <el-option v-for="item in data.academicYearList" :key="item.id" :value="item.value"
                :label="item.title" />
            </el-select>
          </el-form-item>
          <el-form-item label="金额">
            <el-input v-model="itemData.amount" placeholder="请输入金额" class="form-input" type="number" />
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
              <Money />
            </el-icon>
          </div>
          <h2 class="page-title">奖学金管理</h2>
        </div>
      </div>

      <!-- 操作栏 -->
      <div class="action-bar">
        <div class="action-left">
          <el-button type="success" @click="addItem()" class="action-btn add-btn">
            <el-icon>
              <Plus />
            </el-icon>
            添加奖学金
          </el-button>
        </div>
        <div class="action-right">
          <div class="search-group">
            <div class="filter-item">
              <span class="filter-label">学生</span>
              <el-select v-model="data.personId" placeholder="请选择学生" class="filter-select">
                <el-option v-for="item in data.studentList" :key="item.id" :value="item.id"
                  :label="item.title" />
              </el-select>
            </div>
            <div class="filter-item">
              <span class="filter-label">奖学金类型</span>
              <el-select v-model="data.scholarshipTypeId" placeholder="请选择奖学金类型" class="filter-select">
                <el-option v-for="item in data.scholarshipTypeList" :key="item.id" :value="item.id"
                  :label="item.title" />
              </el-select>
            </div>
            <div class="filter-item">
              <span class="filter-label">学年</span>
              <el-select v-model="data.academicYear" placeholder="请选择学年" class="filter-select">
                <el-option v-for="item in data.academicYearList" :key="item.id" :value="item.value"
                  :label="item.title" />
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
                <el-button type="primary" size="small" @click="editItem(scope.$index)"
                  class="table-btn">
                  <el-icon>
                    <Edit />
                  </el-icon>
                  编辑
                </el-button>
                <el-button type="danger" size="small" @click="deleteItem(scope.$index)"
                  class="table-btn delete-btn">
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
          <el-table-column prop="scholarshipName" label="奖学金名称" width="200" show-overflow-tooltip />
          <el-table-column label="金额" width="120">
            <template v-slot="scope">
              <el-tag type="warning" size="small">{{ scope.row.amount }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="academicYear" label="学年" width="120" />
        </el-table>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup name="Scholarship">
import type { ScholarshipData, ScholarshipItem } from "~/domain/models/scholarship";
import { container } from '~/inverfiy.config';
import { ID_SCHOLARSHIP_PRESENTER } from '~/types';
import { ScholarshipPresenter } from "~/domain/presenters/scholarship-presenter";
import { ref } from "vue";
import {
  Money, Edit, Delete, Plus, Search,
  Check, Close
} from '@element-plus/icons-vue'

const presenter = container.get<ScholarshipPresenter>(ID_SCHOLARSHIP_PRESENTER);
let data = ref<ScholarshipData>({} as ScholarshipData);
let itemData = ref<ScholarshipItem>({} as ScholarshipItem);
let editVisible = ref(false);

// 初始化数据
presenter.scholarshipInit().then((res) => {
  data.value = res;
});



// 查询数据
const doQuery = async () => {
  await presenter.getScholarshipList(data.value);
};

// 添加记录
const addItem = async () => {
  itemData.value = presenter.addItem(data.value);
  editVisible.value = true;
};

// 编辑记录
const editItem = async (index: number) => {
  itemData.value = presenter.editItem(data.value, index);
  editVisible.value = true;
};

// 提交记录
const itemSubmit = async () => {
  await presenter.itemSubmit(itemData.value, data.value);
  editVisible.value = false;
};

// 删除记录
const deleteItem = async (index: number) => {
  await presenter.deleteItem(data.value, index);
};
</script>

<style scss scoped>
/* 状态标签样式 */
.status-tag {
  font-weight: 600;
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 6px;
}
</style>
