<template>
  <div class="forum-post-list">
    <el-card>
      <div style="display:flex;justify-content:space-between;align-items:center">
        <h3>论坛帖子</h3>
        <el-button type="primary" @click="create">新建帖子</el-button>
      </div>

      <el-table :data="posts" style="width:100%">
        <el-table-column prop="title" label="标题">
          <template #default="{row}">
            <router-link :to="`/forum/${row.id}`">{{ row.title }}</router-link>
          </template>
        </el-table-column>
        <el-table-column label="作者">
          <template #default="{row}">
            <span>{{ row.authorName || '匿名' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间"/>
      </el-table>

      <el-pagination
        background
        layout="prev, pager, next"
        :total="total"
        :page-size="size"
        @current-change="onPageChange"
      />
    </el-card>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useForumList } from "~/composables/useForum";

export default defineComponent({
  setup() {
    const router = useRouter();
    const page = ref(0);
    const size = ref(10);
    const { posts, total, loading, load } = useForumList();

    const loadPage = async () => await load(page.value, size.value);

    const create = () => router.push({ path: "/forum/new" });

  const onPageChange = (p: number) => { page.value = p - 1; loadPage(); };

    onMounted(loadPage);
    return { posts, total, size, create, onPageChange, loading };
  },
});
</script>

<style scoped>
.forum-post-list { padding: 16px }
</style>
