// middleware/auth.global.ts
import { useAuthStore } from '@/store/auth'
import { useSiteStore } from '@/store/site'

export default defineNuxtRouteMiddleware((to, from) => {
    const authStore = useAuthStore()
    const siteStore = useSiteStore()

    // ✅ 判斷未登入：auth.token 不存在時導回首頁
    if (to.path.startsWith('/member') || to.path.startsWith('/checkout')) {
        if (!authStore.token) {
            console.warn('[Middleware] 尚未登入 → 導回首頁')
            return navigateTo('/')
        }
    }

    // ✅ 額外條件：若信箱未驗證 → 禁止進入購買頁面
    if (to.path.startsWith('/checkout')) {
        if (siteStore.userInfo && !siteStore.userInfo.isEmailVerified) {
            console.warn('[Middleware] 信箱未驗證 → 禁止購買')
            return navigateTo('/member') // 可改成你希望導向的頁面
        }
    }
})
