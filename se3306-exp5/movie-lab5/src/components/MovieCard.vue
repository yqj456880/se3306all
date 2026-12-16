<script setup lang="ts">
import type { Movie } from '../types'

const props = withDefaults(
  defineProps<{
    movie: Movie
    size?: 'sm' | 'md' | 'lg'
    watched?: boolean
  }>(),
  {
    size: 'md',
    watched: false,
  },
)

const emit = defineEmits<{
  toggle: [id: number]
}>()
</script>

<template>
  <article class="movie-card" :class="`movie-card--${props.size}`">
    <div class="movie-card__copy">
      <h3 data-test="title">{{ props.movie.title }}</h3>
      <p data-test="year">{{ props.movie.year }} 年</p>
    </div>
    <button
      class="movie-card__toggle"
      :class="{ 'movie-card__toggle--watched': props.watched }"
      :aria-pressed="props.watched"
      data-test="toggle"
      type="button"
      @click="emit('toggle', props.movie.id)"
    >
      {{ props.watched ? '已看' : '标记已看' }}
    </button>
  </article>
</template>
