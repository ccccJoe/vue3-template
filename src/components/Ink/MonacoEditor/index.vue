<template>
  <div ref="editorContainer" :style="{ width: '100%', height, minHeight: '200px' }"></div>
</template>

<script setup name="monaco">
import * as monaco from "monaco-editor"
import { ref, onMounted, shallowRef, onBeforeUnmount } from "vue"

const props = defineProps({
  modelValue: String,
  language: String,
  readOnly: Boolean,
  height: {
    type: String,
    default: "300px"
  }
})

const editor = shallowRef(null)
const editorContainer = ref(null)
const emits = defineEmits(["update:modelValue"])

function getEditorValue() {
  return editor.value.getValue()
}

onMounted(() => {
  setTimeout(() => {
    editor.value = monaco.editor.create(editorContainer.value, {
      value: props.modelValue || "",
      language: props.language || "json",
      minimap: {
        enabled: true
      },
      readOnly: props.readOnly || false, //是否只读
      theme: "vs-dark" //主题
    })
    // 监听编辑器内容变化
    editor.value.onDidChangeModelContent(() => {
      // 触发父组件的 change 事件，通知编辑器内容变化
      emits("update:modelValue", getEditorValue())
    })
  }, 100)
})

// 销毁实例
onBeforeUnmount(() => {
  if (editor.value) {
    editor.value.dispose()
  }
})

defineExpose({
  getEditorValue
})
</script>

<style lang="scss">
.monaco-editor {
  width: 100% !important;
  height: 100% !important;
}
</style>
