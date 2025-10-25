<template>
  <div class="forum-post-detail">
    <div class="header">
      <el-button type="primary" link @click="handleBack">
        <el-icon><ArrowLeft /></el-icon>
        返回列表
      </el-button>
      <h2>帖子详情</h2>
      <div class="actions" v-if="hasEditPermission">
        <el-button type="primary" @click="handleEdit">
          <el-icon><Edit /></el-icon>
          编辑
        </el-button>
        <el-button type="danger" @click="handleDelete">
          <el-icon><Delete /></el-icon>
          删除
        </el-button>
      </div>
    </div>

    <div class="post-content">
      <div class="post-header">
        <h1 class="post-title">{{ post.title }}</h1>
        <div class="post-meta">
          <span class="author">作者：{{ post.authorName }}</span>
          <span class="time">发布时间：{{ formatDateTime(post.createTime) }}</span>
          <span class="category">
            <el-tag :type="getCategoryTagType(post.category)">{{ getCategoryName(post.category) }}</el-tag>
          </span>
          <span class="stats">
            浏览 {{ post.viewCount }} | 点赞 {{ post.likeCount }} | 评论 {{ post.commentCount }}
          </span>
        </div>
        <div class="post-tags" v-if="post.tags && post.tags.trim() !== ''">
          <el-tag 
            v-for="tag in post.tags.split(',')" 
            :key="tag" 
            type="info" 
            size="small"
            style="margin-right: 5px"
          >
            {{ tag.trim() }}
          </el-tag>
        </div>
      </div>

      <div class="post-body">
        <div class="content" v-html="formatContent(post.content)"></div>
      </div>

      <div class="post-footer">
        <div class="actions">
          <el-button 
              type="success" 
              @click="handleLike"
              :icon="Star">
              点赞 ({{ post.likeCount || 0 }})
          </el-button>
          <el-button 
              type="info" 
              @click="handleComment"
              :icon="ChatDotRound">
              评论 ({{ post.commentCount || 0 }})
          </el-button>
        </div>
      </div>
    </div>

    <!-- 编辑对话框 -->
    <el-dialog
      v-model="editDialogVisible"
      title="编辑帖子"
      width="800px"
      :before-close="handleEditClose"
    >
      <el-form :model="editForm" label-width="80px">
        <el-form-item label="标题" required>
          <el-input v-model="editForm.title" placeholder="请输入帖子标题" />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="editForm.category" placeholder="请选择分类" style="width: 100%">
            <el-option
              v-for="item in categoryList"
              :key="item.id"
              :label="item.title"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="内容" required>
          <el-input
            v-model="editForm.content"
            type="textarea"
            :rows="8"
            placeholder="请输入帖子内容"
          />
        </el-form-item>
        <el-form-item label="标签">
          <el-input v-model="editForm.tags" placeholder="请输入标签，多个标签用逗号分隔" />
        </el-form-item>
        <el-form-item label="置顶">
          <el-switch v-model="editForm.isTop" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleEditSave">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Edit, Delete, Star, ChatDotRound } from '@element-plus/icons-vue'
import { ForumPostPresenter } from '~/domain/presenters/forum-post-presenter'
import { ForumPostItem } from '~/domain/models/forum-post'
import { useAppStore } from '~/stores/app'
import { container } from '~/inverfiy.config';
import { OptionItem } from '~/infrastructure/models/base'; // 添加这个导入
import type { TagProps } from 'element-plus'
import { ID_FORUM_POST_PRESENTER } from '~/types'; // 导入标识符
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const presenter = container.get<ForumPostPresenter>(ID_FORUM_POST_PRESENTER) // 使用标识符获取实例

const post = ref<ForumPostItem>({} as ForumPostItem)
const categoryList = ref<OptionItem[]>([]) // 明确指定类型
const editDialogVisible = ref(false)
const loading = ref(true) // 添加加载状态
const error = ref('') // 添加错误状态

const editForm = reactive({
  postId: 0,
  title: '',
  content: '',
  category: '',
  tags: '',
  isTop: false
})

const hasEditPermission = computed(() => {
  const role = appStore.userInfo?.role
  const currentUser = appStore.userInfo?.username
  return role === 'ROLE_ADMIN' || (role === 'ROLE_TEACHER' && post.value.authorNum === currentUser) || (role === 'ROLE_STUDENT' && post.value.authorNum === currentUser)
})

const getCategoryTagType = (category: string): TagProps['type'] => {
  // 添加对 undefined 或空值的检查
  if (!category || category.trim() === '') {
    return 'info'; // 返回默认类型
  }
  
  // Element Plus el-tag 支持的类型: 'success' | 'warning' | 'danger' | 'info' | '' | 'primary'
  const supportedTypes: TagProps['type'][] = ['success', 'warning', 'danger', 'info', ''];
  // 使用分类名称的哈希值来确定类型，确保结果在支持的范围内
  const hash = Math.abs(category.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0));
  return supportedTypes[hash % supportedTypes.length] || 'info';
}

const formatContent = (content: string) => {
  if (!content) return ''
  return content.replace(/\n/g, '<br>')
}

const handleBack = () => {
  router.push('/PostList')
}

const handleEdit = () => {
  Object.assign(editForm, post.value)
  editDialogVisible.value = true
}

const handleDelete = async () => {
  try {
    const res = await presenter.deletePost(post.value.postId)
    if (res.code === 0) {
      // 删除成功后返回帖子列表
      router.push('/PostList')
    } 
    
  } catch (error) {
    console.error('删除帖子失败:', error)
    ElMessage.error('删除失败，请稍后重试')
  }
}

const handleLike = async () => {
    try {
        const res = await presenter.likePost(post.value.postId)
        if (res.code === 0) {
            // 更新点赞数
            post.value.likeCount = (post.value.likeCount || 0) + 1
        } 
    } catch (error) {
        console.error('点赞失败:', error)
        ElMessage.error('点赞失败，请稍后重试')
    }
}

const handleEditSave = async () => {
    try {
        // 验证表单数据
        if (!editForm.title || editForm.title.trim() === '') {
            ElMessage.error('请输入帖子标题')
            return
        }
        if (!editForm.content || editForm.content.trim() === '') {
            ElMessage.error('请输入帖子内容')
            return
        }
        if (!editForm.category) {
            ElMessage.error('请选择帖子分类')
            return
        }

        // 创建完整的ForumPostItem对象，包含所有必需字段
        const saveData: ForumPostItem = {
            postId: editForm.postId,
            title: editForm.title.trim(),
            content: editForm.content.trim(),
            category: editForm.category,
            tags: editForm.tags || '',
            isTop: editForm.isTop || false,
            // 从原始帖子数据中保留其他字段
            authorName: post.value.authorName || '',
            authorNum: post.value.authorNum || '',
            viewCount: post.value.viewCount || 0,
            likeCount: post.value.likeCount || 0,
            commentCount: post.value.commentCount || 0,
            createTime: post.value.createTime || '',
            updateTime: new Date().toISOString(), // 更新时间为当前时间
            isHot: post.value.isHot || false
        }

        const res = await presenter.savePost(saveData)
        if (res.code === 0) {
            ElMessage.success('保存成功')
            // 更新帖子数据
            Object.assign(post.value, saveData)
            editDialogVisible.value = false
        } else {
            ElMessage.error(res.msg || '保存失败')
        }
    } catch (error) {
        console.error('保存帖子失败:', error)
        ElMessage.error('保存失败，请稍后重试')
    }
}

const handleComment = () => {
  // 这里需要实现评论逻辑
  console.log('评论帖子:', post.value.postId)
}

const handleEditClose = (done: () => void) => {
  editDialogVisible.value = false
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
// 添加分类名称映射函数
const getCategoryName = (categoryId: string): string => {
  if (!categoryId) return ''
  
  // 查找分类列表中的对应项
  const categoryItem = categoryList.value.find(item => item.value === categoryId)
  return categoryItem ? categoryItem.title : categoryId
}
onMounted(async () => {
  try {
    loading.value = true
    error.value = ''
    
    // 获取分类列表数据
    categoryList.value = await presenter.getCategoryOptionList()
    
    const postId = parseInt(route.params.id as string)
    if (postId) {
      post.value = await presenter.getPostDetail(postId)
      console.log('帖子详情数据:', post.value) // 添加调试日志
      
      // 检查数据是否包含必要字段
      if (!post.value.authorName || !post.value.createTime || !post.value.content) {
        console.warn('帖子数据可能不完整:', {
          authorName: post.value.authorName,
          createTime: post.value.createTime,
          content: post.value.content ? '有内容' : '无内容'
        })
      }
    } else {
      error.value = '帖子ID无效'
      ElMessage.error('帖子ID无效')
    }
  } catch (err) {
    console.error('加载帖子详情失败:', err)
    error.value = '加载帖子详情失败'
    ElMessage.error('加载帖子详情失败')
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.forum-post-detail {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.loading-container,
.error-container {
  text-align: center;
  padding: 50px 0;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 20px;
}

.post-content {
  background: #fff;
  border-radius: 8px;
  padding: 30px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.post-header {
  margin-bottom: 30px;
}

.post-title {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 15px;
  line-height: 1.4;
}

.post-meta {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 15px;
  color: #909399;
  font-size: 14px;
}

.post-tags {
  margin-top: 10px;
}

.post-body {
  margin: 30px 0;
  line-height: 1.8;
  font-size: 16px;
  color: #606266;
}

.content {
  white-space: pre-wrap;
  min-height: 100px;
}

.empty-content {
  text-align: center;
  padding: 50px 0;
  color: #909399;
}

.post-footer {
  border-top: 1px solid #e4e7ed;
  padding-top: 20px;
  margin-top: 30px;
}

.actions {
  display: flex;
  gap: 10px;
}
</style>