<template>
  <div class="not-container">
    <img src="@/assets/images/404.png" class="not-img" alt="404" />
    <div class="not-detail">
      <h2>404</h2>
      <h4>Sorry, the page you visited does not exist~🤷‍♂️🤷‍♀️</h4>
      <el-button type="primary" @click="back"> Return to the previous page </el-button>
    </div>
  </div>
</template>

<script setup lang="ts" name="404">
import { useRouter } from "vue-router"
import { HOME_URL } from "@/config"
const router = useRouter()
const back = () => {
  if (window.history.state.back) {
    router.back()
  } else {
    router.push(HOME_URL)
  }
}
</script>

<style scoped lang="scss">
@import "./index";
</style>
