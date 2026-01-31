import { defineStore } from "pinia"
import { ref } from "vue"
import { useRouter } from "vue-router"
import type { LoginResponse } from "@/types/auth"

/**
 * 🧩 Site Store
 * 用於管理整個網站的全域狀態：
 * - 登入狀態
 * - 使用者資料（會員資料）
 * - 初始化與同步 localStorage
 */
export const useSiteStore = defineStore("site", () => {
    const router = useRouter()

    // --------------------------------------------
    // 狀態
    // --------------------------------------------
    const isLogged = ref(false)                     // 是否登入
    const userInfo = ref<LoginResponse["user"] | null>(null) // 會員資料

    // --------------------------------------------
    // 工具：本地快取
    // --------------------------------------------
    const saveUserSession = (user: any) => {
        localStorage.setItem("ve_userInfo", JSON.stringify(user))
    }

    const clearUserSession = () => {
        localStorage.removeItem("ve_userInfo")
    }

    // --------------------------------------------
    // 初始化（頁面重新整理時還原登入狀態）
    // --------------------------------------------
    const handleInit = () => {
        const rawUser = localStorage.getItem("ve_userInfo")
        if (rawUser) {
            const user = JSON.parse(rawUser)
            userInfo.value = user
            isLogged.value = true
        } else {
            isLogged.value = false
            userInfo.value = null
        }
    }

    // --------------------------------------------
    // 設定登入成功後的狀態（由 auth.ts 呼叫）
    // --------------------------------------------
    const setUserInfo = (user: LoginResponse["user"]) => {
        userInfo.value = user
        isLogged.value = true
        saveUserSession(user)
    }

    // --------------------------------------------
    // 登出（清除使用者狀態）
    // --------------------------------------------
    const handleLogout = () => {
        isLogged.value = false
        userInfo.value = null
        clearUserSession()
        localStorage.removeItem("token") // 同步清除 token
        router.push("/") // 回首頁
    }

    // --------------------------------------------
    // 更新使用者資料（例如修改個人檔案後）
    // --------------------------------------------
    const updateUserInfo = (updatedUser: any) => {
        userInfo.value = { ...userInfo.value, ...updatedUser }
        saveUserSession(userInfo.value)
    }

    // --------------------------------------------
    // 輸出
    // --------------------------------------------
    return {
        // 狀態
        isLogged,
        userInfo,

        // 方法
        handleInit,
        handleLogout,
        setUserInfo,
        updateUserInfo,
    }
})
