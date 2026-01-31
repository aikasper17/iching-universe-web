import axios from 'axios'
import type {
    AxiosInstance,
    AxiosRequestConfig,
    AxiosResponse,
    InternalAxiosRequestConfig
} from 'axios'
// ❗ 將 useRuntimeConfig 放進函式裡才不會報錯（避免 SSR 頂層使用 composable）
import { useRuntimeConfig } from '#imports'

/**
 * 建立 API 客戶端方法封裝（不在頂層直接執行）
 */
export function useApiClient() {
    // 正確位置使用 useRuntimeConfig（避免 Nuxt 錯誤）
    const config = useRuntimeConfig()

    /**
     * 建立全域 API 客戶端實例
     */
    const apiClient: AxiosInstance = axios.create({
        baseURL: config.public.apiUrl, // 改成使用 Nuxt 的 runtimeConfig
        timeout: 30000,
        headers: {
            'Content-Type': 'application/json',
            'Auth': config.public.apiKey || 'MC4CAQAwBQYDK2VwBCIEIIOGwRjDCSy7FcJkKfrD9DWr9NzCDlSE6xCQKQAYrBav',
            'Language': 'en',
            'Accept-Version': '0.x',
        },
    })

    // 請求攔截器：加上 token
    apiClient.interceptors.request.use(
        (config: InternalAxiosRequestConfig) => {
            // 🚧 SSR 防護，避免伺服端讀 localStorage
            if (process.client) {
                const token = localStorage.getItem('token') || sessionStorage.getItem('token')

                if (token && config.headers && typeof config.headers.set === 'function') {
                    config.headers.set('Authorization', `Bearer ${token}`)
                }
            }

            return config
        },
        (error) => Promise.reject(error)
    )

    // 回應攔截器：統一錯誤處理
    apiClient.interceptors.response.use(
        (response: AxiosResponse) => {
            //console.log(`[API] ${response.config.method?.toUpperCase()} ${response.config.url} 成功:`, response.data)
            return response
        },
        (error) => {
            // 🔹 統一攔截後端錯誤訊息
            if (axios.isAxiosError(error)) {
                const backendMessage =
                    error.response?.data?.error ||
                    error.response?.data?.message ||
                    error.message ||
                    '未知的伺服器錯誤'

                const normalizedError = new Error(backendMessage)
                // 附加原始資訊方便除錯
                ;(normalizedError as any).status = error.response?.status
                ;(normalizedError as any).data = error.response?.data

                console.error(
                    `[API] ${error.config?.method?.toUpperCase()} ${error.config?.url} 失敗:`,
                    backendMessage,
                )

                return Promise.reject(normalizedError)
            }

            // 🔹 其他非 AxiosError
            return Promise.reject(error)
        }
    )

    // 封裝 API 方法
    return {
        get<T>(url: string, params?: object): Promise<T> {
            return apiClient.get<T>(url, { params }).then((res) => res.data)
        },

        post<T>(url: string, data?: object): Promise<T> {
            return apiClient.post<T>(url, { payload: data }).then((res) => res.data)
        },

        put<T>(url: string, data?: object): Promise<T> {
            return apiClient.put<T>(url, { payload: data }).then((res) => res.data)
        },

        delete<T>(url: string): Promise<T> {
            return apiClient.delete<T>(url).then((res) => res.data)
        },

        // 檔案上傳
        upload<T>(url: string, file: File, additionalParams?: Record<string, string>): Promise<T> {
            const formData = new FormData()
            formData.append('file', file)

            if (additionalParams) {
                Object.keys(additionalParams).forEach((key) => {
                    formData.append(key, additionalParams[key])
                })
            }

            return apiClient.post<T>(url, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            }).then((res) => res.data)
        }
    }
}
