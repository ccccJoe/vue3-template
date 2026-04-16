<template>
  <el-form ref="menuForm" :inline="true" :model="form" :rules="rules" label-position="top">
    <el-row class="w-full">
      <el-col :span="12">
        <el-form-item label="Page file" prop="component">
          <components-cascader :component="form.component" @change="fmtComponent" />
        </el-form-item>
      </el-col>
      <el-col :span="12">
        <el-form-item label="Title" prop="meta.title">
          <el-input v-model="form.meta.title" autocomplete="off" />
        </el-form-item>
      </el-col>
    </el-row>
    <el-row class="w-full">
      <el-col :span="12">
        <el-form-item label="Path" prop="path">
          <el-input v-model="form.path" autocomplete="off" />
        </el-form-item>
      </el-col>
      <el-col :span="12">
        <el-form-item label="Parent">
          <el-tree-select
            v-model="form.parentId"
            style="width: 100%"
            :data="floderOptions"
            filterable
            check-strictly
            default-expand-all
            :props="{ label: 'name' }"
            value-key="id"
            @change="handleTreeSelectChange"
          />
        </el-form-item>
      </el-col>
    </el-row>
    <el-row class="w-full">
      <!-- <el-col :span="12">
        <el-form-item label="图标" prop="meta.icon">
          <icon v-model="form.meta.icon" />
        </el-form-item>
      </el-col> -->
      <el-col :span="12">
        <el-form-item label="Cache view" prop="meta.isKeepAlive">
          <el-select v-model="form.meta.isKeepAlive" style="width: 100%">
            <el-option :value="false" label="No" />
            <el-option :value="true" label="Yes" />
          </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="12">
        <el-form-item label="Hide">
          <el-select v-model="form.meta.isHide" style="width: 100%">
            <el-option :value="false" label="No" />
            <el-option :value="true" label="Yes" />
          </el-select>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row class="w-full" v-if="form.name === 'Iframe'">
      <el-col :span="12">
        <el-form-item label="Url" prop="meta.iframeUrl">
          <el-input v-model="form.meta.iframeUrl" />
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>

<script setup>
import { ref, reactive, watch } from "vue"
import { getFolderTreeApi } from "@/api/modules/tree"
import ComponentsCascader from "./components-cascader.vue"
// import icon from "../Icon/index.vue"
import pathInfo from "@/pathInfo.json"

const props = defineProps({
  data: {
    type: Object,
    default: null
  }
})

const rules = reactive({
  path: [{ required: true, message: "请输入菜单路径", trigger: "blur" }],
  component: [{ required: true, message: "请输入文件路径", trigger: "blur" }],
  "meta.title": [{ required: true, message: "请输入菜单展示名称", trigger: "blur" }]
})

const floderOptions = ref([])
const menuForm = ref(null)
const form = ref({
  path: "",
  name: "",
  parentId: "",
  component: "",
  meta: {
    title: "",
    icon: "",
    isHide: false,
    isKeepAlive: false
  }
})
const tree_node = ref({})

function initForm() {
  menuForm.value?.resetFields()
  tree_node.value = {}
  form.value = {
    path: "",
    name: "",
    parentId: "",
    component: "",
    meta: {
      title: "",
      icon: "",
      isHide: false,
      isKeepAlive: false
    }
  }
}
watch(
  () => props.data,
  val => {
    initForm()
    if (val) {
      form.value = val
      val.parentId && handleTreeSelectChange(val.parentId)
    }
  },
  {
    immediate: true
  }
)
const fmtComponent = component => {
  if (!component) return
  form.value.component = component.replace(/\\/g, "/")
  form.value.meta.title = form.value.name = pathInfo["/src/views" + component]
}

function handleTreeSelectChange(value) {
  // 根据选中的 id 从树形数据中找到对应的节点对象
  const findNode = nodes => {
    for (const node of nodes) {
      if (node.id === value) {
        return node
      }
      if (node.children) {
        const childNode = findNode(node.children)
        if (childNode) {
          return childNode
        }
      }
    }
    return null
  }
  const selectedNode = findNode(floderOptions.value)
  if (selectedNode) {
    tree_node.value = selectedNode
  }
}

const getFolderTree = () => {
  getFolderTreeApi("Menus").then(res => {
    floderOptions.value = res?.data || []
  })
}
getFolderTree()

const validate = fn => {
  menuForm.value.validate(async valid => {
    if (valid) {
      fn()
    }
  })
}

defineExpose({
  form,
  tree_node,
  validate
})
</script>
