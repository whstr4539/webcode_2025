<template>
  <div class="forum-post-list">
    <div class="header">
      <h2>校园论坛</h2>
      <el-button type="primary" @click="handleAdd" v-if="hasPermission">
        <el-icon><Plus /></el-icon>
        新增帖子
      </el-button>
    </div>

    <div class="search-bar">
      <el-input
        v-model="data.search"
        placeholder="搜索帖子标题或内容"
        style="width: 300px"
        clearable
        @clear="handleSearch"
        @keyup.enter="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>

      <el-select
        v-model="data.category"
        placeholder="选择分类"
        style="width: 200px; margin-left: 10px"
        clearable
        @change="handleSearch"
      >
        <el-option
          v-for="item in data.categoryList"
          :key="item.id"
          :label="item.title"
          :value="item.value"
        />
      </el-select>

      <el-button type="primary" @click="handleSearch" style="margin-left: 10px">
        <el-icon><Search /></el-icon>
        搜索
      </el-button>
    </div>

    <el-table :data="data.dataList" border style="width: 100%; margin-top: 20px">
      <el-table-column prop="postId" label="ID" width="80" />
      <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
      <el-table-column prop="authorName" label="作者" width="120" />
      <el-table-column prop="category" label="分类" width="120">
        <template #default="{ row }">
          <el-tag :type="getCategoryTagType(row.category)">{{ getCategoryName(row.category) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="viewCount" label="浏览量" width="100" />
      <el-table-column prop="likeCount" label="点赞数" width="100" />
      <el-table-column prop="commentCount" label="评论数" width="100" />
      <el-table-column label="创建时间" width="180">
        <template #default="{ row }">
          {{ formatDateTime(row.createTime) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row, $index }">
          <el-button link type="primary" @click="handleView(row)">查看</el-button>
          <el-button 
            link 
            type="primary" 
            @click="handleEdit(row, $index)"
            v-if="hasEditPermission(row)"
          >
            编辑
          </el-button>
          <el-button 
            link 
            type="danger" 
            @click="handleDelete($index)"
            v-if="hasDeletePermission(row)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
      :before-close="handleClose"
    >
      <el-form :model="currentItem" label-width="80px">
        <el-form-item label="标题" required>
          <el-input v-model="currentItem.title" placeholder="请输入帖子标题" />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="currentItem.category" placeholder="请选择分类" style="width: 100%">
            <el-option
              v-for="item in data.categoryList.filter(item => item.id !== 0)"
              :key="item.id"
              :label="item.title"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="内容" required>
          <el-input
            v-model="currentItem.content"
            type="textarea"
            :rows="8"
            placeholder="请输入帖子内容"
          />
        </el-form-item>
        <el-form-item label="标签">
          <el-input v-model="currentItem.tags" placeholder="请输入标签，多个标签用逗号分隔" />
        </el-form-item>
        <el-form-item label="置顶">
          <el-switch v-model="currentItem.isTop" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSave">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup name="PostList">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Plus, Search } from '@element-plus/icons-vue'
import { ForumPostPresenter } from '~/domain/presenters/forum-post-presenter'
import { ForumPostItem,ForumPostData } from '~/domain/models/forum-post'
import { useAppStore } from '~/stores/app'
import { container } from '~/inverfiy.config';
import type { TagProps } from 'element-plus'
import { OptionItem } from '~/infrastructure/models/base'; // 添加这个导入
import { ID_FORUM_POST_PRESENTER } from '~/types'; // 导入标识符
const router = useRouter()
const appStore = useAppStore()
const presenter = container.get<ForumPostPresenter>(ID_FORUM_POST_PRESENTER) // 使用标识符获取实例

const data = reactive({
  search: '',
  category: '',
  dataList: [] as ForumPostItem[],
  categoryList: [] as OptionItem[], // 明确指定类型
  currentIndex: 0
})

const dialogVisible = ref(false)
const isEdit = ref(false)
const currentItem = ref<ForumPostItem>({} as ForumPostItem)

const dialogTitle = computed(() => isEdit.value ? '编辑帖子' : '新增帖子')

// 权限控制 - 参照请假审批的权限检查方式
const hasPermission = computed(() => {
  const role = appStore.userInfo?.role
  return role === 'ROLE_ADMIN' || role === 'ROLE_TEACHER' || role === 'ROLE_STUDENT'
})

const hasEditPermission = (row: ForumPostItem) => {
  const role = appStore.userInfo?.role
  const currentUser = appStore.userInfo?.username
  return role === 'ROLE_ADMIN' || (role === 'ROLE_TEACHER' && row.authorNum === currentUser) || (role === 'ROLE_STUDENT' && row.authorNum === currentUser)
}

const hasDeletePermission = (row: ForumPostItem) => {
  const role = appStore.userInfo?.role
  const currentUser = appStore.userInfo?.username
  return role === 'ROLE_ADMIN' || (role === 'ROLE_TEACHER' && row.authorNum === currentUser) || (role === 'ROLE_STUDENT' && row.authorNum === currentUser)
}

// 修复：确保返回 Element Plus 支持的正确类型
const getCategoryTagType = (category: string): TagProps['type'] => {
  // Element Plus el-tag 支持的类型: 'success' | 'warning' | 'danger' | 'info' | '' | 'primary'
  const supportedTypes: TagProps['type'][] = ['success', 'warning', 'danger', 'info', ''];
  // 使用分类名称的哈希值来确定类型，确保结果在支持的范围内
  const hash = Math.abs(category.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0));
  return supportedTypes[hash % supportedTypes.length] || '';
}

const handleAdd = () => {
  isEdit.value = false
  currentItem.value = presenter.addItem(data)
  dialogVisible.value = true
}

const handleEdit = (row: ForumPostItem, index: number) => {
  isEdit.value = true
  currentItem.value = presenter.editItem(data, index)
  dialogVisible.value = true
}

const handleView = (row: ForumPostItem) => {
  // 跳转到详情页面
  router.push(`/PostDetail/${row.postId}`)
}

const handleDelete = async (index: number) => {
  await presenter.deleteItem(data, index)
}

const handleSave = async () => {
  await presenter.itemSave(currentItem.value, data)
  dialogVisible.value = false
}

const handleSearch = async () => {
  await presenter.getPostList(data)
}

const handleClose = (done: () => void) => {
  dialogVisible.value = false
  done()
}

// 添加日期时间格式化函数
const formatDateTime = (dateString: string): string => {
  if (!dateString) return ''
  
  try {
    const date = new Date(dateString)
    if (isNaN(date.getTime())) return dateString
    
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    
    return `${year}年${month}月${day}日 ${hours}:${minutes}`
  } catch (error) {
    console.error('日期格式化错误:', error)
    return dateString
  }
}
const getCategoryName = (categoryId: string): string => {
  if (!categoryId) return ''
  
  // 查找分类列表中的对应项
  const categoryItem = data.categoryList.find(item => item.value === categoryId)
  
  // 如果没找到，尝试使用id匹配（有些情况下可能使用id而不是value）
  if (!categoryItem) {
    const categoryItemById = data.categoryList.find(item => item.id.toString() === categoryId)
    if (categoryItemById) {
      return categoryItemById.title
    }
  }
  
  return categoryItem ? categoryItem.title : categoryId
}

onMounted(async () => {
  Object.assign(data, await presenter.forumInit())
  
  
})
</script>

<style scoped>
.forum-post-list {
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.search-bar {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}
</style>