import splitter from "vue-devui/splitter"
import "vue-devui/splitter/style.css"
import Tree from "vue-devui/tree"
import "vue-devui/tree/style.css"
import Select from "vue-devui/select"
import "vue-devui/select/style.css"

export default {
  install: app => {
    app.use(splitter).use(Tree).use(Select)
  }
}
