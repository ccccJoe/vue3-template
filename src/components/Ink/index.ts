import InkTree from "./Tree/index.vue"
import InkForm from "./Form/index.vue"
import BascInfo from "./BascInfo/index.vue"
import SplitPane from "./Sider/splitPane.vue"
import ProTable from "@/components/ProTable/index.vue"

import type { App, Component } from "vue"
const components: Component = { InkTree, InkForm, BascInfo, SplitPane, ProTable }

export default {
  install(app: App) {
    Object.keys(components).forEach((key: string) => {
      app.component(key, components[key]) //遍历挂载组件
    })
  }
}
