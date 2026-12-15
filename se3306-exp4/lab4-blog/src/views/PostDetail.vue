<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute } from "vue-router";
import { useBlogStore } from "../stores/blog";

const route = useRoute();
const blog = useBlogStore();

const id = computed(() => Number(route.params.id));
const post = computed(() => blog.blogById[id.value]);
const commentText = ref("");

function submitComment() {
  const text = commentText.value.trim();
  if (!text || !post.value) return;
  blog.addComment(post.value.id, text);
  commentText.value = "";
}
</script>

<template>
  <div v-if="!post">
    <h2>文章不存在</h2>
    <RouterLink to="/">返回首页</RouterLink>
  </div>

  <article v-else class="detail">
    <h1>{{ post.title }}</h1>
    <p class="meta">{{ post.category }} · {{ post.publishedAt }}</p>
    <p>{{ post.content }}</p>

    <button class="btn" @click="blog.likePost(post.id)">
      点赞 {{ post.likes }}
    </button>

    <section class="comments">
      <h3>评论</h3>
      <p v-if="post.comments.length === 0">还没有评论。</p>
      <ul v-else>
        <li v-for="c in post.comments" :key="c.id">
          {{ c.text }} <small>{{ c.createdAt }}</small>
        </li>
      </ul>

      <form @submit.prevent="submitComment" class="form-row">
        <input v-model="commentText" placeholder="写评论" class="input" />
        <button type="submit" class="btn">发表</button>
      </form>
    </section>
  </article>
</template>
