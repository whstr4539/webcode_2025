<template>
  <div class="comment-list">
    <el-card>
      <h4>评论</h4>

      <el-input type="textarea" v-model="newContent" placeholder="写评论..." />
      <div style="margin-top:8px">
        <el-button type="primary" @click="add">提交</el-button>
      </div>

      <el-divider />

      <div v-for="c in comments" :key="c.id" class="comment-item">
        <div style="display:flex;justify-content:space-between">
          <div>
            <strong>{{ c.authorName || '匿名' }}</strong>
            <div v-html="c.content" />
          </div>
          <div>
            <el-button type="text" @click="startReply(c)">回复</el-button>
            <el-button type="text" @click="del(c.id)">删除</el-button>
          </div>
        </div>
        <div v-if="replyTo === c.id" style="margin-left:16px; margin-top:8px">
          <el-input type="textarea" v-model="replyContent" placeholder="回复..." />
          <div style="margin-top:6px">
            <el-button size="small" type="primary" @click="reply(c.id)">发送</el-button>
            <el-button size="small" @click="cancelReply">取消</el-button>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from "vue";
import { useComments } from "~/composables/useForum";

export default defineComponent({
  props: { postId: { type: Number, required: true } },
  setup(props) {
    const comments = ref<any[]>([]);
    const newContent = ref("");
    const replyContent = ref("");
    const replyTo = ref<number | null>(null);

    const { comments: c, loadTop, add: addComment, reply: replyComment, del: delComment } = useComments(props.postId);
    const load = async () => { await loadTop(); comments.value = c.value; };
    const add = async () => { if (!newContent.value) return; await addComment(newContent.value); newContent.value = ""; await loadTop(); comments.value = c.value; };

    const startReply = (c: any) => { replyTo.value = c.id; };
    const cancelReply = () => { replyTo.value = null; replyContent.value = "" };

    const reply = async (parentId: number) => { if (!replyContent.value) return; await replyComment(parentId, replyContent.value); replyContent.value = ""; replyTo.value = null; await loadTop(); comments.value = c.value; };
    const del = async (id: number) => { await delComment(id); await loadTop(); comments.value = c.value; };

    onMounted(load);
    return { comments, newContent, add, startReply, replyContent, reply, cancelReply, replyTo, del };
  },
});
</script>

<style scoped>
.comment-item { padding: 8px 0; border-bottom: 1px dashed #eee }
</style>
