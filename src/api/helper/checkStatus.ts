import { ElMessage } from "element-plus"

/**
 * @description: 校验网络请求状态码
 * @param {Number} status
 * @return void
 */
export const checkStatus = (status: number) => {
  const prefix = `${status}: `
  switch (status) {
    case 400:
      ElMessage.error(prefix + "Request failed! Please try again later")
      break
    case 401:
      ElMessage.error(prefix + "Login expired! Please login again")
      break
    case 403:
      ElMessage.error(prefix + "Current account has no access permission")
      break
    case 404:
      ElMessage.error(prefix + "The resource you are accessing does not exist")
      break
    case 405:
      ElMessage.error(prefix + "Request method error! Please try again later")
      break
    case 408:
      ElMessage.error(prefix + "Request timeout! Please try again later")
      break
    case 500:
      ElMessage.error(prefix + "Service exception")
      break
    case 502:
      ElMessage.error(prefix + "Gateway error")
      break
    case 503:
      ElMessage.error(prefix + "Service unavailable")
      break
    case 504:
      ElMessage.error(prefix + "Gateway timeout")
      break
    default:
      ElMessage.error("Request failed")
  }
}
