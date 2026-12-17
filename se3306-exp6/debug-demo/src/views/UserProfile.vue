<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getUser, type User } from "../api/request";
import { demo } from "../demoState";

const route = useRoute();
const router = useRouter();
const user = ref<User | null>(null);
const error = ref("");

async function load() {
  error.value = "";
  try {
    user.value = await getUser(Number(route.params.id));
  } catch (e) {
    error.value = (e as Error).message;
  }
}

onMounted(load);
</script>

<template>
  <h1>用户主页 #{{ route.params.id }}</h1>

  <p v-if="error" class="err">接口失败：{{ error }}</p>

  <!-- ▼ 第 1 步的 bug：user 还是 null 时直接取 .name，渲染就抛 TypeError -->
  <p v-if="demo.unsafe">姓名：{{ user?.name ?? "（还没有数据）" }}</p>
  <!-- △ 修好的写法：可选链，null 也不会炸 -->
  <!-- <p v-else>姓名：{{ user?.name ?? "（还没有数据）" }}</p> -->

  <p v-if="user" style="color: #6b7284">粉丝 {{ user.fans }} 人</p>

  <p style="margin-top: 16px">
    <button @click="router.push(`/user/${route.params.id}/fans`)">
      看粉丝列表
    </button>
    <button @click="load">重新请求</button>
  </p>
</template>
