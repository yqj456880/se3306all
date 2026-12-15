<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useBlogStore } from "../stores/blog";
import { getPosts, setMockFail } from "../api/posts";
import PostItem from "../components/PostItem.vue";

const blog = useBlogStore();
const keyword = ref("");
const loaded = ref(false);
const isLoading = ref(false);
const error = ref("");
const loadingText = ref("");

const filtered = computed(() => {
  if (!loaded.value) return [];
  const k = keyword.value.trim();
  return k ? blog.posts.filter((p) => p.title.includes(k)) : blog.posts;
});

async function loadPosts() {
  isLoading.value = true;
  error.value = "";
  loadingText.value = "正在载入……";
  try {
    await getPosts();
    loaded.value = true;
  } catch {
    loaded.value = false;
    error.value = "载入失败，请稍后再试";
  } finally {
    isLoading.value = false;
    loadingText.value = "";
  }
}

function retry() {
  setMockFail(false);
  loadPosts();
}

function simulateFail() {
  setMockFail(true);
  loadPosts();
}

onMounted(loadPosts);
</script>

<template>
  <div>
    <h1>我的博客</h1>
    <input v-model="keyword" placeholder="搜索标题" class="input" />
    <button class="btn" @click="simulateFail">模拟接口失败（演示）</button>

    <p v-if="isLoading">{{ loadingText }}</p>

    <div v-else-if="error">
      <p class="error">{{ error }}</p>
      <button class="btn" @click="retry">重试</button>
    </div>

    <p v-else-if="filtered.length === 0">没有匹配的文章。</p>

    <div v-else>
      <PostItem
        v-for="p in filtered"
        :key="p.id"
        :post="p"
        @like="blog.likePost"
      />
    </div>
  </div>
</template>
