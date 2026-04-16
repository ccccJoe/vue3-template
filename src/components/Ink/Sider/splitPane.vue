<template>
  <section>
    <d-splitter
      class="splitter-border"
      :orientation="orientation"
      :split-bar-size="splitBarSize"
      style="height: 85vh; min-height: 650px"
    >
      <template #DSplitterPane>
        <d-splitter-pane
          collapse-direction="before"
          :size="size"
          :min-size="minSize"
          :collapsible="true"
          class="m-2 bg-white rounded-md left-pane overflow-hidden"
        >
          <slot name="left"></slot>
        </d-splitter-pane>
        <d-splitter-pane :min-size="minSize" class="m-2 bg-white rounded-md right-pane overflow-hidden">
          <el-scrollbar height="100%">
            <slot name="right"></slot>
          </el-scrollbar>
        </d-splitter-pane>
      </template>
    </d-splitter>
  </section>
</template>

<script setup name="SplitPaneVue">
import { ref } from "vue"
const props = defineProps({
  size: String
})

const orientation = ref("horizontal")
const splitBarSize = "2px"
// splitter pane input
const size = ref(props.size || "20%")
const minSize = ref("15%")
// const maxSize = ref("70%");
// const sizeChange = size => {};
// const collapsedChange = event => {};
</script>

<style>
.pane-content {
  padding: 0 12px;
}

/* .splitter-border {
  border: 1px solid #dfe1e6;
} */

.left-pane .dot,
.right-pane .dot {
  background: var(--el-color-primary);
  border-color: var(--el-color-primary);
  filter: brightness(1.1);
  color: #fff;
}

.devui-splitter__collapse {
  background: var(--el-color-primary) !important;
  left: -50% !important;
}
</style>
