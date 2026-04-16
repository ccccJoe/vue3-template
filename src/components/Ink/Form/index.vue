<template>
  <el-form :model="formData" label-width="auto" :rules="rules" ref="formRef" :inline="inline" v-loading="loading">
    <el-form-item v-for="item in filterFormItems" :key="item.key" :label="item.label" :prop="item.key">
      <span v-if="item.element === 'text'" class="form-text">{{ formData[item.key] }}</span>
      <component
        v-else-if="['el-radio-group', 'el-select'].includes(item.element)"
        :is="item.element"
        v-model="formData[item.key]"
        v-bind="item.attrs"
        :disabled="disabled || item.disabled"
        class="w-full"
      >
        <component
          v-for="(ele, index) in item.attrs.options"
          :is="item.attrs.childEle"
          :key="index"
          :value="ele.value"
          :label="ele.label"
        >
          {{ ele.label }}
        </component>
      </component>
      <MonacoEditor v-else-if="item.element === 'CodeEditor'" v-model="formData[item.key]"></MonacoEditor>
      <component
        v-else
        :is="`${item.element || 'el-input'}`"
        v-model="formData[item.key]"
        v-bind="item.attrs"
        :disabled="disabled || item.disabled"
      />
    </el-form-item>
    <slot></slot>
    <el-form-item v-if="api && showFooterBtn" label=" ">
      <el-button @click="cancel" v-show="showCancelBtn">Cancel</el-button>
      <el-button type="primary" @click="submit" :loading="submitLoading">Submit</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup name="InkForm">
import { defineProps, ref, computed, defineEmits, watch } from "vue"
import MonacoEditor from "@/components/Ink/MonacoEditor/index.vue"

const emit = defineEmits(["formCancel", "formSubmit"])

const props = defineProps({
  formItems: {
    type: Array,
    default: () => []
  },
  editData: {
    type: Object,
    default: null
  },
  api: {
    type: Function,
    default: null
  },
  extParams: {
    type: [String, Number, Array],
    default: () => []
  },
  extData: {
    type: Object,
    default: null
  },
  inline: {
    type: Boolean,
    default: false
  },
  formaterReqData: {
    type: Function,
    default: null
  },
  showFooterBtn: {
    type: Boolean,
    default: true
  },
  showCancelBtn: {
    type: Boolean,
    default: true
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

const formData = ref({})
const formRef = ref(null)
const loading = ref(false)
const submitLoading = ref(false)

const filterFormItems = computed(() => {
  const items = props.formItems.filter(item => {
    if (item.show) {
      const show = item.show(formData.value)
      if (!show) {
        delete formData.value[item.key]
      }
      return show
    }
    return true
  })
  return items
})

const rules = computed(() => {
  const rules = {}
  filterFormItems.value
    .filter(x => x.required)
    .forEach(x => {
      rules[x.key] = [
        {
          required: true,
          message: `${x.label} is a required field`,
          trigger: "blur"
        }
      ]
    })
  return rules
})

const getParams = () => {
  if (!props.extParams) return []
  if (Array.isArray(props.extParams)) {
    return props.extParams
  } else {
    return [props.extParams]
  }
}

const submit = async () => {
  formRef.value?.validate().then(() => {
    if (!props.api) return
    submitLoading.value = true
    const params = getParams()
    let data = Object.assign(formData.value, props.extData)
    if (props.formaterReqData) {
      data = props.formaterReqData(data)
    }
    props
      .api(...params, data)
      .then(res => {
        emit("formSubmit", res)
      })
      .finally(() => (submitLoading.value = false))
  })
}

const cancel = () => {
  emit("formCancel")
}

// 回显
// const initData = () => {
//   if (props.editData) {
//     loading.value = true
//     filterFormItems.value.forEach(x => {
//       formData[x.key] = x.formater ? x.formater(props.editData[x.key]) : props.editData[x.key]
//     })
//     loading.value = false
//   }
// }

// 重置表单
const resetForm = () => {
  formRef.value?.resetFields()
  formRef.value?.clearValidate()
}

watch(
  () => props.formItems,
  () => {
    setTimeout(() => {
      props.formItems
        ?.filter(x => x.hasOwnProperty("defaultValue"))
        .forEach(x => {
          if (formData.value[x.key] === null || formData.value[x.key] === undefined) {
            formData.value[x.key] = x.defaultValue
          }
        })
      formRef.value?.clearValidate()
    }, 100)
  },
  {
    deep: true,
    immediate: true
  }
)

watch(
  () => props.editData,
  () => {
    loading.value = true
    formData.value = {}
    if (props.editData && Object.keys(props.editData).length) {
      props.formItems.forEach(x => {
        const value = props.editData[x.key]
        if (value !== null && value !== undefined) {
          formData.value[x.key] = x.formater ? x.formater(value) : value
        }
      })
    }
    setTimeout(() => {
      formRef.value?.clearValidate()
    }, 100)
    loading.value = false
  },
  {
    deep: true,
    immediate: true
  }
)

// // 监听数据变化
// watchEffect(() => {
//   loading.value = true
//   props.formItems?.filter(x => x.hasOwnProperty("defaultValue")).forEach(x => (formData.value[x.key] = x.defaultValue))
//   if (props.editData && Object.keys(props.editData).length) {
//     props.formItems.forEach(x => {
//       const value = props.editData[x.key]
//       if (value !== null && value !== undefined) {
//         formData.value[x.key] = x.formater ? x.formater(value) : value
//       }
//     })
//   }
//   setTimeout(() => {
//     formRef.value?.clearValidate()
//   }, 100)
//   loading.value = false
// })

// 暴露属性，方法
defineExpose({
  formData,
  resetForm,
  submit
})
</script>
