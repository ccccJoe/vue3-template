<template>
  <div>
    <el-descriptions
      :title="title"
      :border="border"
      :label-width="labelWidth"
      :column="column"
      :direction="direction"
      size="small"
    >
      <template #title>
        <slot name="title"></slot>
      </template>
      <template #extra>
        <slot name="extra"></slot>
      </template>
      <el-descriptions-item :label="item.label" v-for="item in items" :key="item.key">
        <template v-if="!formData"> </template>
        <template v-else-if="Array.isArray(formData[item.key])">
          <!-- 数组中的元素为对象 并要求显示JSON -->
          <template v-if="item.isJson">
            <el-scrollbar height="300px">
              <json-viewer :value="data[item.key]" copyable sort :expand-depth="9"></json-viewer>
            </el-scrollbar>
          </template>
          <!-- 字符串的数组 -->
          <el-tag v-for="(ele, i) in formData[item.key]" v-else :key="i" class="mr-2" type="info">{{ ele }}</el-tag>
        </template>
        <!-- 值为元素，树状显示 -->
        <template v-else-if="formData[item.key] && typeof formData[item.key] === 'object' && !item.formater">
          <!-- <BascInfo :items="item.child" :data="data[item.key]" direction="vertical"></BascInfo> -->
          <span v-for="key in Object.keys(formData[item.key])" :key="key" class="mr-2">{{ formData[item.key][key] }}</span>
          <!-- <el-tree
            class="w-full"
            :data="
              Object.keys(formData[item.key]).map(key => ({
                label: key,
                children: formData[item.key][key] ? [{ label: formData[item.key][key] }] : null
              }))
            "
            default-expand-all
          /> -->
        </template>
        <!-- 文本内容 -->
        <span v-else class="text-container">
          <template v-if="item.isEditor">
            <WangEditor :value="formData[item.key] || ''" disabled hide-tool-bar height="300px"></WangEditor>
          </template>
          <template v-else-if="typeof formData[item.key] === 'string' && formData[item.key]?.includes('http')">
            <a :href="formData[item.key]" target="_blank" class="text-blue-500">
              {{ formData[item.key] }}
            </a>
          </template>
          <template v-else>
            {{ item.formater ? item.formater(formData[item.key]) : formData[item.key] }}
          </template>
        </span>
      </el-descriptions-item>
      <slot></slot>
    </el-descriptions>
  </div>
</template>

<script setup name="BascInfo">
import { JsonViewer } from "vue3-json-viewer"
import "vue3-json-viewer/dist/index.css"
import { defineProps, watchEffect, ref, defineExpose } from "vue" // 导入 defineProps 和 watch 函数
// import WangEditor from "@/components/WangEditor/index.vue"
import { defineAsyncComponent } from "vue"

const WangEditor = defineAsyncComponent(() => import("@/components/WangEditor/index.vue"))

const props = defineProps({
  labelWidth: {
    type: String,
    default: "200px"
  },
  items: {
    type: Array,
    default: () => {
      return []
    }
  },
  data: {
    type: Object,
    default: () => {
      return {}
    }
  },
  title: {
    type: String,
    default: ""
  },
  border: {
    type: Boolean,
    default: true
  },
  column: {
    type: Number,
    default: 1
  },
  direction: {
    type: String,
    default: "horizontal"
  },
  api: Function, // 接口api,
  params: [String, Object] // 接口参数
})

const formData = ref(props.data)

watchEffect(() => {
  formData.value = props.data
  if (props.params && props.api) {
    props.api(props.params).then(res => {
      if (typeof res?.data === "string") {
        const { key } = props.items[0]
        formData.value = {
          [key]: res.data
        }
      } else {
        formData.value = res?.data || {}
      }
    })
  }
})

// 暴露方法，属性
defineExpose({
  formData
})
</script>

<style scoped>
.text-container {
  white-space: pre-line; /* 或者使用 pre-wrap */
}
</style>
