<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useBlogStore } from "../stores/blog";

const router = useRouter();
const blog = useBlogStore();

const title = ref("");
const content = ref("");
const category = ref("技术");
const error = ref("");

function submit() {
  if (!title.value.trim()) {
    error.value = "标题不能为空";
    return;
  }
  error.value = "";
  blog.addPost({
    title: title.value.trim(),
    content: content.value.trim(),
    category: category.value,
  });
  router.push("/");
}
</script>

<template>
  <form @submit.prevent="submit" class="form">
    <h2>写文章</h2>
    <input v-model="title" placeholder="标题" class="input" />
    <textarea v-model="content" placeholder="正文" class="textarea" />
    <select v-model="category" class="input">
      <option>技术</option>
      <option>随笔</option>
      <option>生活</option>
    </select>
    <p v-if="error" class="error">{{ error }}</p>
    <button type="submit" class="btn">发布</button>
  </form>
</template>
