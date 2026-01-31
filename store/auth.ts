import { defineStore } from 'pinia'
import authService from '@/services/authService'
import type {
    LoginRequest, LoginResponse,
    RegisterRequest, RegisterResponse,
    VerifyEmailRequest, VerifyEmailResponse,
    ForgotRequest, ForgotResponse,
    SubscriptionRequest, SubscriptionResponse,
    SendVerifyEmailRequest, SendVerifyEmailResponse,
    ChangePasswordRequest, ChangePasswordResponse,
} from '@/types/auth'
import { useSiteStore } from "@/store/site"

/**
 * 🧩 Auth Store
 * 專職負責登入、註冊、驗證信箱、忘記密碼、訂閱方案。
 * ⚠️ 使用者資料一律交由 site store 管理。
 */
export const useAuthStore = defineStore('auth', {
    // --------------------------------------------
    // 狀態定義區（state）
    // --------------------------------------------
    state: () => ({
        token: null as string | null,        // 儲存 JWT token
        rememberMe: false,                   // 是否記住登入狀態
        initialized: false,                  // 是否已初始化（防止重複觸發）
        loading: true,                       // 控制登入狀態初始化中
    }),

    // --------------------------------------------
    // 行為邏輯區（actions）
    // --------------------------------------------
    actions: {
        /**
         * 🧩 初始化登入狀態（在 app 啟動 / reload 時呼叫）
         */
        async init() {
            if (this.initialized) return
            this.initialized = true

            // 嘗試從 localStorage 或 sessionStorage 還原 token
            const token = localStorage.getItem('token') || sessionStorage.getItem('token')
            if (token && !this.token) {
                this.token = token
            }

            // 若無 token，略過
            if (!this.token) {
                this.loading = false // 沒 token 也要結束 loading
                return
            }

            // 檢查 token 是否仍有效（選擇性）
            try {
                // 若 token 有效但 siteStore.userInfo 不存在，重新載入會員資料
                const siteStore = useSiteStore()
                if (!siteStore.userInfo) {
                    const profile = await authService.profile()
                    if (profile?.user) {
                        siteStore.setUserInfo(profile.user)
                        console.log('[Auth] 自動恢復登入狀態')
                    }
                }
            } catch (error) {
                console.warn('[Auth] Token 無效 → 自動登出')
                this.logout()
            } finally {
                this.loading = false // 無論成功或失敗都關閉 loading
            }
        },

        /**
         * 🔐 login：登入並更新 site store 狀態
         */
        async login(credentials: LoginRequest, rememberMe = false) {
            try {
                const response: LoginResponse = await authService.login(credentials)

                if (!response?.token || !response?.user) {
                    throw new Error(response.message || '登入失敗：無效的回應')
                }

                // 🔹 記錄 token
                this.token = response.token
                this.rememberMe = rememberMe

                // 🔹 儲存 token（根據是否記住我）
                if (import.meta.client) {
                    const storage = rememberMe ? localStorage : sessionStorage
                    storage.setItem('token', response.token)
                }

                // 🔹 更新 site store（交由 site 管理 user）
                const siteStore = useSiteStore()
                siteStore.setUserInfo(response.user)

                console.log('[Auth] 登入成功 → 已交由 site store 管理會員資料')
                return response
            } catch (error: any) {
                const msg = error?.message || '登入失敗'
                console.error('[Auth] 登入失敗:', msg)
                throw new Error(msg)
            }
        },

        /**
         * 🔓 logout：登出（同時清除 site store 狀態）
         */
        logout() {
            this.token = null
            this.rememberMe = false
            this.initialized = false   // 重新整理時會重新跑 init
            this.loading = false       // 關閉 loading

            // 清除 token
            if (import.meta.client) {
                localStorage.removeItem('token')
                sessionStorage.removeItem('token')
            }

            // 通知 site store 一起登出
            const siteStore = useSiteStore()
            siteStore.handleLogout()

            console.log('[Auth] 已登出並清除所有會員資料')
        },

        /**
         * 🆕 register：註冊新帳號後自動登入
         * 成功後交由 site store 管理會員資料。
         */
        async register(data: RegisterRequest, rememberMe = false) {
            try {
                const response: RegisterResponse = await authService.register(data)

                // 確認回傳結果
                if (!response?.token || !response?.user) {
                    throw new Error('註冊失敗：無效的回應')
                }

                // 儲存 token
                this.token = response.token
                this.rememberMe = rememberMe

                if (import.meta.client) {
                    const storage = rememberMe ? localStorage : sessionStorage
                    storage.setItem('token', response.token)
                }

                // 更新 site store
                const siteStore = useSiteStore()
                siteStore.setUserInfo(response.user)

                console.log('[Auth] 註冊成功 → 已自動登入並同步至 site store')
                return response
            } catch (error: any) {
                console.error('[Auth] 註冊失敗:', error)
                throw new Error(error?.message || '註冊失敗')
            }
        },


        /**
         * 📬 sendVerifyEmail：寄送驗證信
         */
        async sendVerifyEmail(data: SendVerifyEmailRequest) {
            try {
                const response: SendVerifyEmailResponse = await authService.sendVerifyEmail(data)

                if (!response.status) {
                    throw new Error(response.message || '寄送驗證信失敗')
                }

                console.log('[Auth] 驗證信已寄出')
                return response
            } catch (error: any) {
                console.error('[Auth] 寄送驗證信失敗:', error)
                throw new Error(error?.message || '寄送驗證信失敗')
            }
        },

        /**
         * ✉️ verifyEmail：驗證信箱
         */
        async verifyEmail(data: VerifyEmailRequest) {
            try {
                const response: VerifyEmailResponse = await authService.verifyEmail(data)

                if (!response.isVerified) {
                    throw new Error(response.error || '驗證失敗')
                }

                return response
            } catch (error: any) {
                console.error('[Auth] 驗證失敗:', error)
                throw new Error(error?.message || '驗證失敗')
            }
        },

        /**
         * 🔑 forgot：忘記密碼（寄送臨時密碼）
         */
        async forgot(data: ForgotRequest) {
            try {
                const response: ForgotResponse = await authService.forgot(data)

                if (!response.success) {
                    throw new Error(response.message || '忘記密碼失敗')
                }

                return response
            } catch (error: any) {
                console.error('[Auth] 忘記密碼失敗:', error)
                throw new Error(error?.message || '忘記密碼失敗')
            }
        },

        /**
         * 🔒 changePassword：修改使用者密碼
         */
        async changePassword(data: ChangePasswordRequest) {
            try {
                const response = await authService.changePassword(data)

                if (!response.success) {
                    throw new Error(response.message || '密碼更新失敗')
                }

                // 若有新的 token 回傳則更新
                if (response.token) {
                    this.token = response.token

                    if (import.meta.client) {
                        const storage = this.rememberMe ? localStorage : sessionStorage
                        storage.setItem('token', response.token)
                    }
                }

                console.log('[Auth] 密碼更新成功')
                return response
            } catch (error: any) {
                console.error('[Auth] 密碼更新失敗:', error)
                throw new Error(error?.message || '密碼更新失敗')
            }
        },

        /**
         * 💳 updateSubscription：變更或新增訂閱方案
         */
        async updateSubscription(data: SubscriptionRequest): Promise<SubscriptionResponse> {
            try {
                const response = await authService.updateSubscription(data)

                // 同步更新 site store 會員方案
                const siteStore = useSiteStore()
                if (siteStore.userInfo) {
                    siteStore.userInfo.planName = response.plan
                    siteStore.userInfo.planExpiredAt = response.expireAt

                    if (siteStore.userInfo.customer) {
                        siteStore.userInfo.customer.isTrial = false
                        siteStore.userInfo.customer.expireAt = response.expireAt
                        siteStore.userInfo.customer.trialEndsAt = null
                    }

                    siteStore.updateUserInfo(siteStore.userInfo)
                }

                console.log('[Auth] 訂閱方案已更新並同步至 site store')
                return response
            } catch (error: any) {
                console.error('[Auth] 訂閱方案變更失敗:', error)
                throw new Error(error?.message || '訂閱方案變更失敗')
            }
        },
    },

    // --------------------------------------------
    // 自動持久化設定
    // --------------------------------------------
    // persist 設定開啟自動持久化功能（需搭配 pinia-plugin-persistedstate 插件）
    persist: {
        // 可以簡寫為 true，或明確指定要儲存的欄位與儲存方式
        enabled: true,                                 // 開啟持久化
        strategies: import.meta.client
            ? [
                  {
                      storage: localStorage,           // 使用 localStorage 儲存（只在 client）
                      paths: ['token', 'rememberMe'],  // 指定要儲存的欄位
                  },
              ]
            : [], // SSR 階段不要使用 storage
    },
})
