import { defineStore } from "pinia"
// import { UserState } from "@/stores/interface";
import piniaPersistConfig from "@/stores/helper/persist"
import { HOME_URL } from "@/config"

export const useUserStore = defineStore({
  id: "user",
  state: () => ({
    token: "",
    userInfo: { name: "admin", xuser_id: "" },
    REDIRECT_URL: HOME_URL
  }),
  getters: {},
  actions: {
    // Set Token
    setToken(token: string) {
      this.token = token
    },
    // Set setUserInfo
    setUserInfo(userInfo) {
      this.userInfo = userInfo
    },
    setRedirectUrl(url: string) {
      this.REDIRECT_URL = url
    }
  },
  persist: piniaPersistConfig("user")
})
