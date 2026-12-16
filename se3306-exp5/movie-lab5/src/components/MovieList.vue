<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Movie } from '../types'
import MovieCard from './MovieCard.vue'

const props = defineProps<{
  movies: Movie[]
  watchedIds: number[]
}>()

const emit = defineEmits<{
  toggle: [id: number]
}>()

const shownCount = ref(3)
const visibleMovies = computed(() => props.movies.slice(0, shownCount.value))

function loadMore() {
  shownCount.value = Math.min(shownCount.value + 3, props.movies.length)
}
</script>

<template>
  <section class="movie-list" aria-label="电影列表">
    <div v-if="visibleMovies.length" class="movie-list__items">
      <MovieCard
        v-for="movie in visibleMovies"
        :key="movie.id"
        :movie="movie"
        :watched="props.watchedIds.includes(movie.id)"
        data-test="item"
        @toggle="emit('toggle', $event)"
      />
    </div>
    <p v-else class="movie-list__empty">暂无电影</p>

    <button
      v-if="shownCount < props.movies.length"
      class="load-more"
      data-test="load-more"
      type="button"
      @click="loadMore"
    >
      加载更多
      <span aria-hidden="true">＋</span>
    </button>
    <p v-else-if="props.movies.length" class="movie-list__end" data-test="end">
      已经看到最后了
    </p>
  </section>
</template>
