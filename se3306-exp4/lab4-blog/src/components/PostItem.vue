<script setup lang="ts">
import type { Post } from "../types";

defineProps<{ post: Post }>();
const emit = defineEmits<{ (e: "like", id: number): void }>();
</script>

<template>
  <article class="post-item">
    <RouterLink :to="`/posts/${post.id}`" class="title">
      {{ post.title }}
    </RouterLink>
    <p class="meta">{{ post.category }} · {{ post.publishedAt }}</p>
    <p class="content">{{ post.content }}</p>
    <button class="btn" @click="emit('like', post.id)">
      点赞 {{ post.likes }}
    </button>
  </article>
</template>
