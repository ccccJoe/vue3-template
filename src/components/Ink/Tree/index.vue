<template>
  <div v-loading="loading">
    <div class="p-2">
      <div class="mb-4" v-if="showFilter">
        <el-input v-model="filterText" style="width: 100%" placeholder="Filter" clearable @change="filterTree">
          <template #append>
            <div style="min-width: 70px">
              <el-dropdown split-button type="primary" @click="filterTree">
                <span>Search</span>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item @click="loadTreeFn">Refresh</el-dropdown-item>
                    <el-dropdown-item @click="toggleTree(true)">Expand All</el-dropdown-item>
                    <el-dropdown-item @click="toggleTree(false)">Collapse All</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </template>
        </el-input>
      </div>
      <el-scrollbar :height>
        <d-tree
          v-if="treeData.length"
          ref="treeRef"
          style="width: 100%; height: 100%"
          :data="treeData"
          @node-click="handleNodeClick"
          :check="check"
          @check-change="checkChange"
        >
          <template #icon="{ nodeData, toggleNode }">
            <span
              style="width: 16px"
              v-if="nodeData.children && nodeData.children.length"
              @click="
                event => {
                  event.stopPropagation()
                  toggleNode(nodeData)
                }
              "
            >
              <svg
                :style="{
                  transform: nodeData.expanded ? 'rotate(90deg)' : '',
                  marginLeft: '-2.5px',
                  marginRight: showFolderIcon ? '14.5px' : '2px',
                  cursor: 'pointer'
                }"
                viewBox="0 0 1024 1024"
                width="12"
                height="12"
              >
                <path d="M204.58705 951.162088 204.58705 72.836889 819.41295 511.998977Z" fill="#8a8e99"></path>
              </svg>
            </span>
          </template>
          <template #content="{ nodeData }">
            <template v-if="showFolderIcon && !check">
              <svg
                style="margin-right: 4px"
                viewBox="0 0 16 16"
                width="16"
                height="16"
                v-if="nodeData.tree_node_type !== 'Entity' && nodeData.property_type !== 'VALUE'"
              >
                <path
                  :d="`${
                    nodeData.tree_node_type === 'Entity'
                      ? 'M13,6 L9,6 L9,5 L9,2 L3,2 L3,14 L13,14 L13,6 Z M12.5857864,5 L10,2.41421356 L10,5 L12.5857864,5 Z M2,1 L10,1 L14,5 L14,15 L2,15 L2,1 Z'
                      : nodeData.expanded
                        ? 'M16,6 L14,14 L2,14 L0,6 L16,6 Z M14.7192236,7 L1.28077641,7 L2.78077641,13 L13.2192236,13 L14.7192236,7 Z M6,1 L8,3 L15,3 L15,5 L14,5 L14,4 L7.58578644,4 L5.58578644,2 L2,2 L2,5 L1,5 L1,1 L6,1 Z'
                        : 'M14,6 L14,5 L7.58578644,5 L5.58578644,3 L2,3 L2,6 L14,6 Z M14,7 L2,7 L2,13 L14,13 L14,7 Z M1,2 L6,2 L8,4 L15,4 L15,14 L1,14 L1,2 Z'
                  }`"
                  stroke-width="1"
                  fill="#8a8e99"
                ></path>
              </svg>
            </template>
            <span class="ink-tree-node">
              <span
                v-if="nodeData[defaultProps.label] && getRowTitleSearchIndex(nodeData) > -1"
                :title="nodeData.description"
                class="w-4/5 truncate"
              >
                <span class="ml-1">{{ nodeData[defaultProps.label].substr(0, getRowTitleSearchIndex(nodeData)) }}</span>
                <span style="color: #f50">{{
                  nodeData[defaultProps.label].substr(getRowTitleSearchIndex(nodeData), filterText.length)
                }}</span>
                <span>{{ nodeData[defaultProps.label].substr(getRowTitleSearchIndex(nodeData) + filterText.length) }}</span>
              </span>
              <span class="text-sm ml-1 w-4/5 truncate" v-else :title="nodeData.description">
                {{ nodeData[defaultProps.label] }}
              </span>
              <slot name="custom" :node-data="nodeData" v-if="$slots.custom"></slot>
            </span>
          </template>
        </d-tree>
        <el-empty description="No Data" v-else>
          <template #image>
            <p></p>
          </template>
        </el-empty>
      </el-scrollbar>
    </div>
  </div>
</template>

<script setup>
import { defineProps, ref, watch, defineEmits, nextTick, computed, onMounted } from "vue"
// import { Search } from "@element-plus/icons-vue"

defineOptions({
  name: "InkTree"
})

const props = defineProps({
  init: {
    // 默认加载
    type: Boolean,
    default: true
  },
  api: Function,
  root: {
    type: Boolean,
    default: true
  }, // 是否添加根节点
  rootLabel: String,
  defaultProps: {
    // 对齐字段
    type: Object,
    default: () => ({
      children: "children",
      key: "id",
      label: "name"
    })
  },
  needParams: {
    // 请求参数是否必传
    type: Boolean,
    default: false
  },
  requestParams: [String, Number, Array], // 请求params
  defaultSelectFirst: {
    // 默认选中第一个可选项
    type: Boolean,
    default: true
  },
  nodeMethod: Function,
  // 可勾选
  check: {
    type: [String, Boolean],
    default: null
  },
  showFilter: {
    type: Boolean,
    default: true
  },
  showFolderIcon: {
    type: Boolean,
    default: true
  },
  height: {
    type: String,
    default: "75vh"
  }
})

const emit = defineEmits(["selectNode", "clickNode"])

const extParams = computed(() => {
  if (Array.isArray(props.requestParams)) return props.requestParams
  return props.requestParams ? [props.requestParams] : []
})

const loading = ref(false)
const filterText = ref("")
const treeData = ref([])
const treeRef = ref()
const firstSelectNode = ref(null)
const selectedNode = ref(null)

const loadTreeFn = async () => {
  if (!props.api) {
    treeData.value = []
    return
  }
  loading.value = true
  const res = await props.api(...extParams.value).catch(() => {
    loading.value = false
  })
  let data = res?.data || []
  data = Array.isArray(data) ? data : [data]
  treeData.value = props.root
    ? [
        {
          [props.defaultProps.label]: `All ${props.rootLabel}`,
          [props.defaultProps.key]: "-1",
          children: data,
          disableSelect: true
        }
      ]
    : data
  generateTreeData(treeData.value)

  await nextTick()
  // 展开全部节点
  // treeRef.value?.treeFactory?.expandAllNodes();
  // 默认选中第一个
  const selectNode = treeRef.value?.treeFactory?.treeData.value.find(x => x.selected)
  if (props.defaultSelectFirst && !selectNode) {
    firstSelectNode.value = treeRef.value?.treeFactory?.treeData.value.find(
      x => !x.disableSelect && x.tree_node_type !== "Folder"
    )
    treeRef.value?.treeFactory?.setNodeValue(firstSelectNode.value, "selected", true)
    emit("clickNode", firstSelectNode.value)
  }
  loading.value = false
}

const init = () => {
  if (!props.init) return
  if (props.needParams && !extParams.value.length) return
  nextTick(loadTreeFn)
}

function generateTreeData(data) {
  if (props.formatResult) {
    props.formatResult(data)
  }
  data.forEach(item => {
    // 默认全部展开
    item.expanded = true
    // 选中之前已选中的节点
    if (selectedNode.value && selectedNode.value[props.defaultProps.key] === item[props.defaultProps.key]) {
      item.selected = true
      selectedNode.value = item
      emit("clickNode", selectedNode.value)
    }
    if (props.nodeMethod) {
      props.nodeMethod(item)
    }
    // if (props.check && checkedNodes.value?.find(x => x[props.defaultProps.key] === item[props.defaultProps.key])) {
    //   item.checked = true
    // }
    if (item.children && item.children.length) generateTreeData(item.children)
  })
}

onMounted(init)

// 监听api参数变化，重新加载数据
watch(
  () => extParams.value,
  (val, oldV) => {
    try {
      if (JSON.stringify(val) === JSON.stringify(oldV)) return
    } catch (error) {}
    selectedNode.value = null
    if (loading.value) return
    if (props.needParams && !val.length) return
    loadTreeFn()
  }
)

// 点击节点
const handleNodeClick = node => {
  if (node.disableSelect) return
  if (firstSelectNode.value) {
    treeRef.value.treeFactory.setNodeValue(firstSelectNode.value, "selected", false)
    firstSelectNode.value = null
  }
  selectedNode.value = node
  emit("clickNode", node)
}

// 搜索过滤
const filterTree = () => {
  treeRef.value.treeFactory.searchTree(filterText.value, { isFilter: true, matchKey: props.defaultProps.label })
}

const checkChange = node => {
  console.log("checkChange node:", node)
}

// 获取已选节点
const checkedNodes = computed(() => {
  if (!props.check) return []
  return treeRef.value?.treeFactory?.getCheckedNodes() || []
})

// 展开、折叠所有节点
const toggleTree = expanded => {
  if (expanded) {
    treeRef.value.treeFactory.expandAllNodes(expanded)
  } else {
    treeRef.value?.treeFactory?.treeData.value.forEach(node => {
      treeRef.value.treeFactory.setNodeValue(node, "expanded", expanded)
    })
  }
}

function getRowTitleSearchIndex(row) {
  return row[props.defaultProps.label]?.toLowerCase().indexOf(filterText.value?.toLowerCase())
}

function clearCheckedNodes() {
  checkedNodes.value.forEach(node => {
    treeRef.value.treeFactory.setNodeValue(node, "checked", false)
  })
}

// 暴露方法，属性
defineExpose({
  loadTreeFn,
  filterTree,
  checkedNodes,
  clearCheckedNodes
})
</script>

<style>
.devui-tree__node-content--value-wrapper {
  width: 100%;
}
</style>
