<template>
  <div class="theme-setting">
    <em :class="'iconfont icon-zhuti'" class="toolBar-icon" @click="openDrawer"></em>
  </div>
</template>

<script setup lang="ts">
import mittBus from "@/utils/mittBus"
const openDrawer = () => {
  mittBus.emit("openThemeDrawer")
}
</script>
