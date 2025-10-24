import { ref } from "vue";
import { container } from "~/inverfiy.config";
import { ID_FORUM_SERVICE } from "~/types";
import { IForumService } from "~/infrastructure/boundaries/forum-service";

const service = container.get<IForumService>(ID_FORUM_SERVICE);

export function useForumList() {
  const posts = ref<any[]>([]);
  const total = ref(0);
  const loading = ref(false);

  const load = async (page = 0, size = 10) => {
    loading.value = true;
    try {
      const res = await service.listPosts(undefined, page, size);
      posts.value = res?.content || res || [];
      total.value = res?.totalElements ?? posts.value.length;
    } finally {
      loading.value = false;
    }
  };

  return { posts, total, loading, load };
}

export function usePostDetail() {
  const post = ref<any>(null);
  const loading = ref(false);

  const get = async (id: number) => {
    loading.value = true;
    try {
      post.value = await service.getPost(id);
      return post.value;
    } finally { loading.value = false; }
  };

  const create = async (payload: any) => {
    return await service.createPost(payload);
  };

  const remove = async (id: number) => {
    return await service.deletePost(id);
  };

  return { post, loading, get, create, remove };
}

export function useComments(postId: number) {
  const comments = ref<any[]>([]);
  const loading = ref(false);

  const loadTop = async () => {
    loading.value = true;
    try {
      comments.value = await service.listTopLevelComments(postId);
    } finally { loading.value = false; }
  };

  const add = async (content: string) => {
    return await service.addComment(postId, { content });
  };

  const reply = async (parentId: number, content: string) => {
    return await service.replyComment(postId, parentId, { content });
  };

  const del = async (id: number) => {
    return await service.deleteComment(id);
  };

  return { comments, loading, loadTop, add, reply, del };
}
