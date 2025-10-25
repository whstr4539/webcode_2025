<template>
  <div class="main-view-container">
    <!-- 竞赛编辑对话框 -->
    <el-dialog v-model="editVisible" :close-on-click-modal="false" width="50%" class="custom-dialog" destroy-on-close>
      <template #header>
        <div class="dialog-header">
          <div class="header-icon">
            <el-icon>
              <Trophy />
            </el-icon>
          </div>
          <h3 class="dialog-title">竞赛信息编辑</h3>
        </div>
      </template>

      <div class="edit-form-container">
        <el-form :model="itemData" class="base-table-edit-form" label-width="100px">
          <el-form-item label="学生">
            <el-select v-model="itemData.personId" placeholder="请选择学生" class="form-select">
              <el-option v-for="item in data.studentList" :key="item.id" :value="item.id" :label="item.title" />
            </el-select>
          </el-form-item>
          <el-form-item label="竞赛类型">
            <el-select v-model="itemData.competitionTypeId" placeholder="请选择竞赛类型" class="form-select">
              <el-option v-for="item in data.competitionTypeList" :key="item.id" :value="item.id" :label="item.title" />
            </el-select>
          </el-form-item>
          <el-form-item label="获奖等级">
            <el-select v-model="itemData.awardLevel" placeholder="请选择获奖等级" class="form-select">
              <el-option v-for="item in data.awardLevelList" :key="item.id" :value="item.value" :label="item.title" />
            </el-select>
          </el-form-item>
          <el-form-item label="学年">
            <el-select v-model="itemData.academicYear" placeholder="请选择学年" class="form-select">
              <el-option v-for="item in data.academicYearList" :key="item.id" :value="item.value" :label="item.title" />
            </el-select>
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
              <Trophy />
            </el-icon>
          </div>
          <h2 class="page-title">竞赛管理</h2>
        </div>
      </div>

      <!-- 操作栏 -->
      <div class="action-bar">
        <div class="action-left">
          <el-button type="success" @click="addItem()" class="action-btn add-btn">
            <el-icon>
              <Plus />
            </el-icon>
            添加竞赛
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
            <div class="filter-item">
              <span class="filter-label">竞赛类型</span>
              <el-select v-model="data.competitionTypeId" placeholder="请选择竞赛类型" class="filter-select">
                <el-option v-for="item in data.competitionTypeList" :key="item.id" :value="item.id" :label="item.title" />
              </el-select>
            </div>
            <div class="filter-item">
              <span class="filter-label">学年</span>
              <el-select v-model="data.academicYear" placeholder="请选择学年" class="filter-select">
                <el-option v-for="item in data.academicYearList" :key="item.id" :value="item.value" :label="item.title" />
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
        <el-table :data="data.dataList || []" stripe class="base-table-table">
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
          <el-table-column prop="competitionName" label="竞赛类型" width="200" show-overflow-tooltip />
          <el-table-column prop="awardLevel" label="获奖等级" width="120" />
          <el-table-column prop="academicYear" label="学年" width="150" />
        </el-table>
      </div>
      

    </div>
  </div>
</template>

<script lang="ts" setup name="Competition">
import type { CompetitionData, CompetitionItem } from "~/domain/models/competition";
import { container } from '~/inverfiy.config';
import { ID_COMPETITION_PRESENTER } from '~/types';
import { CompetitionPresenter } from "~/domain/presenters/competition-presenter";
import { ref } from "vue";
import { Trophy, Edit, Delete, Plus, Search, Check, Close } from '@element-plus/icons-vue';

const presenter = container.get<CompetitionPresenter>(ID_COMPETITION_PRESENTER);
let data = ref<CompetitionData>({} as CompetitionData);
let itemData = ref<CompetitionItem>({} as CompetitionItem);
let editVisible = ref(false);

// 初始化数据
presenter.competitionInit().then((res) => {
  data.value = res;
  // 初始化后自动加载竞赛数据列表
  doQuery();
});

// 查询数据
const doQuery = async () => {
  await presenter.getCompetitionList(data.value);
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

<style scoped>
/* 基础样式继承自其他管理页面 */
</style>