import { useAuthStore } from '@/store/auth'
import { useSiteStore } from '@/store/site'
import authService from '@/services/authService'

export default defineNuxtPlugin(async () => {
    const authStore = useAuthStore()
    const siteStore = useSiteStore()

    // 1️⃣ 嘗試從 localStorage / sessionStorage 還原 token
    const token =
        localStorage.getItem('token') || sessionStorage.getItem('token')

    if (token && !authStore.token) {
        authStore.token = token
    }

    // 若沒有 token 直接略過
    if (!authStore.token) return

    // 2️⃣ 檢查 token 是否有效（視後端情況，可略）
    try {
        // 若 token 有效但 siteStore.userInfo 不存在 → 自動載入使用者資料
        if (!siteStore.userInfo) {
            const profile = await authService.profile()
            if (profile?.user) {
                siteStore.setUserInfo(profile.user)
                console.log('[Auth Plugin] 自動恢復登入狀態')
            }
        }
    } catch (error) {
        console.warn('[Auth Plugin] Token 無效 → 自動登出')
        authStore.logout()
    }
})
