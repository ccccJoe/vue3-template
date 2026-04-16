<template>
  <div>
    <div class="p-4" v-loading="loading">
      <div class="mb-4">
        <el-input v-model="filterText" style="width: 100%" placeholder="Filter">
          <template #append>
            <el-button :icon="Search" type="primary" @click="filterTree" />
          </template>
        </el-input>
      </div>
      <el-tree
        ref="treeRef"
        style="width: 100%; height: 100%"
        :data="treeData"
        :props="defaultProps"
        node-key="id"
        default-expand-all
        @node-click="handleNodeClick"
        :expand-on-click-node="false"
        :filter-node-method="filterNode"
      >
        <template #default="{ node, data }">
          <slot name="custom" :node="node" :data="data"></slot>
        </template>
      </el-tree>
    </div>
  </div>
</template>
<script setup>
import { defineProps, ref, watch, defineEmits } from "vue"
import { Search } from "@element-plus/icons-vue"

const props = defineProps({
  init: {
    type: Boolean,
    default: true
  },
  api: Function,
  rootLabel: String,
  defaultProps: {
    type: Object,
    default: {
      children: "children",
      key: "id",
      label: "name"
    }
  },
  needParams: {
    type: Boolean,
    default: false
  },
  requestParams: Array
})

const emit = defineEmits(["select-node"])

const loading = ref(false)
const filterText = ref(null)
const treeData = ref([])
const treeRef = ref(null)

const loadTreeFn = async () => {
  loading.value = true
  const res = await props.api(...props.requestParams)
  treeData.value = res?.data?.length
    ? [
        {
          [props.defaultProps.label]: `All ${props.rootLabel}`,
          [props.defaultProps.key]: "-1",
          [props.defaultProps.children]: res.data,
          disabled: true
        }
      ]
    : []
  loading.value = false
}
props.init && !props.needParams && loadTreeFn()

watch(() => props.requestParams, loadTreeFn)

// 点击节点
const handleNodeClick = node => {
  emit("select-node", node)
}

// 搜索过滤
const filterNode = (value, data) => {
  if (!value) return true
  return data.name.includes(value)
}

const filterTree = () => {
  treeRef.value?.filter(filterText.value)
}
</script>
