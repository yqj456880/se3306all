<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { fetchMovies } from './api/movies'
import MovieList from './components/MovieList.vue'
import type { Movie } from './types'

const movies = ref<Movie[]>([])
const watchedIds = ref<number[]>([])
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    movies.value = await fetchMovies()
  } catch {
    error.value = '加载失败，请稍后重试。'
  } finally {
    loading.value = false
  }
})

function toggleWatched(id: number) {
  watchedIds.value = watchedIds.value.includes(id)
    ? watchedIds.value.filter((watchedId) => watchedId !== id)
    : [...watchedIds.value, id]
}
</script>

<template>
  <main class="page-shell">
    <header class="page-header">
      <p class="eyebrow">YOUR NEXT MOVIE NIGHT</p>
      <h1>电影收藏</h1>
      <p class="page-header__intro">
        收藏那些值得再看一遍的故事。
        <span v-if="!loading && !error">{{ movies.length }} 部精选电影</span>
      </p>
    </header>

    <section class="collection" aria-labelledby="collection-title">
      <div class="collection__heading">
        <div>
          <p class="eyebrow">THE COLLECTION</p>
          <h2 id="collection-title">精选片单</h2>
        </div>
        <span v-if="!loading && !error" class="collection__count">
          {{ watchedIds.length }} / {{ movies.length }} 已看
        </span>
      </div>

      <p v-if="loading" class="status-message" role="status">正在准备片单…</p>
      <p v-else-if="error" class="status-message status-message--error" data-test="error" role="alert">
        {{ error }}
      </p>
      <MovieList
        v-else
        :movies="movies"
        :watched-ids="watchedIds"
        @toggle="toggleWatched"
      />
    </section>

    <footer class="page-footer">一部好电影，值得被记住。</footer>
  </main>
</template>
