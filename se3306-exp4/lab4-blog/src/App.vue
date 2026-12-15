<script setup lang="ts"></script>

<template>
  <nav class="nav">
    <RouterLink to="/">首页</RouterLink>
    <RouterLink to="/new">写文章</RouterLink>
  </nav>
  <main class="main">
    <RouterView />
  </main>
</template>
