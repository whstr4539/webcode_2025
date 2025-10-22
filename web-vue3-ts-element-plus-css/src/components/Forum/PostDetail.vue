<template>
  <div class="post-detail">
    <el-card>
      <div v-if="isNew">
        <el-form :model="form">
          <el-form-item label="标题">
            <el-input v-model="form.title" />
          </el-form-item>
          <el-form-item label="内容">
            <el-input type="textarea" v-model="form.content" />
          </el-form-item>
          <el-button type="primary" @click="submit">提交</el-button>
        </el-form>
      </div>
      <div v-else>
        <h2>{{ post.title }}</h2>
        <div v-html="post.content" class="content" />
        <div style="margin-top:12px">
          <el-button type="danger" @click="deletePost">删除</el-button>
        </div>
      </div>
    </el-card>

    <comment-list v-if="!isNew" :postId="id" />
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { usePostDetail, useComments } from "~/composables/useForum";
import { container } from "~/inverfiy.config";
import { ID_FORUM_PRESENTER } from "~/types";
import { ForumPresenter } from "~/domain/presenters/forum-presenter";
import CommentList from "./CommentList.vue";

export default defineComponent({
  components: { CommentList },
  setup() {
    const route = useRoute();
    const router = useRouter();
    const idParam = route.params.id as string | undefined;
    const isNew = route.path.includes("/forum/new") || !idParam;
    const id = isNew ? NaN : Number(idParam);
    const post = ref<any>({ title: "", content: "" });
    const form = ref({ title: "", content: "" });
    const presenter = container.get<ForumPresenter>(ID_FORUM_PRESENTER);
    const { post: detailPost, get, create, remove } = usePostDetail();
    const { comments, loadTop } = useComments(Number(id));

    const load = async () => {
      if (!isNew && !Number.isNaN(id)) {
        await get(id);
        post.value = detailPost.value;
        await loadTop();
      }
    };

    const submit = async () => {
      try {
        if (!form.value.title || !form.value.content) {
          // simple client-side validation
          // eslint-disable-next-line @typescript-eslint/no-var-requires
          const { ElMessage } = require('element-plus');
          ElMessage.warning('请填写标题和内容');
          return;
        }
        const res = await create({ title: form.value.title, content: form.value.content });
        if (res && (res.id || res.id === 0)) {
          // created successfully
          router.push({ path: `/forum/${res.id}` });
        } else {
          // no id returned
          // eslint-disable-next-line @typescript-eslint/no-var-requires
          const { ElMessage } = require('element-plus');
          ElMessage.error('创建帖子失败：服务端未返回新帖ID');
        }
      } catch (e: any) {
        console.error('create post failed', e);
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const { ElMessage } = require('element-plus');
        ElMessage.error(e?.message || '创建帖子失败，请检查登录或网络');
      }
    };

    const deletePost = async () => {
      if (!isNew && !Number.isNaN(id)) {
        const ok = await presenter.deletePost(id);
        if (ok) router.push({ path: "/forum" });
      }
    };

    onMounted(load);
    return { post, id, isNew, form, submit, deletePost };
  },
});
</script>

<style scoped>
.content { margin-top:12px }
</style>
