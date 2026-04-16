<template>
  <div class="flex justify-between items-center gap-2 w-full">
    <el-select v-model="activeComponent" placeholder="Select" clearable class="w-full" filterable @change="emitChange">
      <el-option v-for="item in pathOptions" :key="item.value" :label="item.label" :value="item.value" />
    </el-select>
    <!-- <el-cascader
      placeholder="请选择文件路径"
      :options="pathOptions"
      v-model="activeComponent"
      filterable
      class="w-full"
      clearable
      @change="emitChange"
    /> -->
    <!-- <el-input v-else v-model="tempPath" placeholder="页面:view/xxx/xx.vue 插件:plugin/xx/xx.vue" @change="emitChange" /> -->
    <!-- <el-button @click="togglePathIsSelect">{{ pathIsSelect ? '手动输入' : '快捷选择' }}
      </el-button> -->
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from "vue"
import pathInfo from "@/pathInfo.json"

const props = defineProps({
  component: {
    type: String,
    default: ""
  }
})

const emits = defineEmits(["change"])

const pathOptions = ref([])
const activeComponent = ref("")

function convertToCascaderOptions(data) {
  const result = []

  for (const path in data) {
    const label = data[path]
    const parts = path.split("/src/views").filter(Boolean)
    result.push({
      value: parts[0],
      label
    })
  }
  return result
}

watch(
  () => props.component,
  value => {
    initCascader(value)
  }
)

onMounted(() => {
  pathOptions.value = convertToCascaderOptions(pathInfo)
  initCascader(props.component)
})

const initCascader = value => {
  // 新增的时候
  if (value === "") {
    activeComponent.value = []
    return
  }

  // 编辑的时候，根据路径判断是选择框还是输入框
  if (pathInfo[`/src/views/${value}`]) {
    activeComponent.value = value.split("/").filter(Boolean)
    return
  }
  activeComponent.value = value
}

const emitChange = () => {
  emits("change", activeComponent.value)
}
</script>

<style scoped lang="scss"></style>
