import authMenuList from "@/assets/json/authMenuList.json"
import authButtonList from "@/assets/json/authButtonList.json"

/**
 * @name 登录模块
 */
/**
 * @description 用户登录
 * @param data 登录表单数据
 */
export const loginApi = (data: any) => {
  return Promise.resolve({
    code: 200,
    data: {
      access_token: data?.token || "mock-token-123456",
      token_type: data?.token_type || "Bearer"
    },
    msg: "登录成功"
  })
}

/**
 * @description 获取菜单列表
 */
export const getAuthMenuListApi = () => {
  return Promise.resolve(authMenuList)
}

/**
 * @description 获取按钮权限
 */
export const getAuthButtonListApi = () => {
  return Promise.resolve(authButtonList)
}

/**
 * @description 用户退出登录
 */
export const logoutApi = () => {
  return Promise.resolve({
    code: 200,
    data: {},
    msg: "退出成功"
  })
}

/**
 * @description 登录后获取用户信息
 */
export const getUserInfoApi = () => {
  return Promise.resolve({
    code: 200,
    data: {
      name: "admin",
      xuser_id: "1"
    },
    msg: "获取成功"
  })
}
