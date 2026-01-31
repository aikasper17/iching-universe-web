// services/authService.ts
import { useApiClient } from './apiService'
import type {
  LoginRequest, LoginResponse,
  RegisterRequest, RegisterResponse,
  VerifyEmailRequest, VerifyEmailResponse,
  ForgotRequest, ForgotResponse,
  SubscriptionRequest, SubscriptionResponse,
  SendVerifyEmailRequest, SendVerifyEmailResponse,
  ChangePasswordRequest, ChangePasswordResponse,
} from '@/types/auth'

export default {
    /**
     * 使用 userName, Email & 密碼登入
     * @param {LoginRequest} data - 登入請求資料
     * @returns {Promise<LoginResponse>} - 登入回應（包含 token 和使用者資訊）
     */
    async login(data: LoginRequest): Promise<LoginResponse> {
      const api = useApiClient()
      return api.post<LoginResponse>('/auth/vidaraEngine/login', data)
    },

    /**
     * 取得目前登入的使用者資料
     * - 需要在 Header 帶入 Authorization: Bearer <token>
     * - 用於 reload 時自動恢復登入狀態
     */
    async profile() {
        const api = useApiClient()
        return api.get<{ status: boolean; user: any }>('/auth/vidaraEngine/profile')
    },

    /**
     * 使用 userName, Email & 密碼註冊
     * @param {RegisterRequest} data - 註冊請求資料
     * @returns {Promise<RegisterResponse>} - 註冊回應（包含 token 和使用者資訊）
     */
    async register(data: RegisterRequest): Promise<RegisterResponse> {
      const api = useApiClient()
      return api.post<RegisterResponse>('/auth/vidaraEngine/addUser', data)
    },

    /**
     * 寄送驗證信（重新寄送或註冊後寄送）
     * @param {SendVerifyEmailRequest} data - 包含 email 或 userId
     * @returns {Promise<SendVerifyEmailResponse>}
     */
    async sendVerifyEmail(data: SendVerifyEmailRequest): Promise<SendVerifyEmailResponse> {
      const api = useApiClient()
      return api.post<SendVerifyEmailResponse>('/auth/verification/email/vidaraEngine/sendVerifyEmail', data)
    },

    /**
     * 使用 userId 與 驗證碼 驗證電子郵件
     * @param {VerifyEmailRequest} data - { id, code }
     * @returns {Promise<VerifyEmailResponse>}
     */
    async verifyEmail(data: VerifyEmailRequest): Promise<VerifyEmailResponse> {
      const api = useApiClient()
      const { id, code } = data
      return api.put<VerifyEmailResponse>(`/auth/verification/email/vidaraEngine/verifyEmailCode/${id}/${code}`)
    },

    /**
     * 忘記密碼（寄送臨時密碼）
     * @param {ForgotRequest} data - 包含 email
     * @returns {Promise<ForgotResponse>} - 回傳結果
     */
    async forgot(data: ForgotRequest): Promise<ForgotResponse> {
        const api = useApiClient()
        return api.post<ForgotResponse>('/auth/vidaraEngine/forgotPassword', data)
    },


    /**
     * 更改密碼
     * @param {ChangePasswordRequest} data - 包含 userId、舊密碼、新密碼、確認密碼與 customerUserName
     * @returns {Promise<ChangePasswordResponse>} - 回傳修改結果（成功與否與訊息）
     */
    async changePassword(data: ChangePasswordRequest): Promise<ChangePasswordResponse> {
        const api = useApiClient()
        return api.post<ChangePasswordResponse>('/auth/vidaraEngine/changePassword', data)
    },

    /**
     * 變更或新增訂閱方案
     * @param {SubscriptionRequest} data - 包含會員 ID 與方案代碼
     * @returns {Promise<SubscriptionResponse>} - 回傳目前方案與到期日
     */
    async updateSubscription(data: SubscriptionRequest): Promise<SubscriptionResponse> {
        const api = useApiClient()
        return api.put<SubscriptionResponse>('/auth/updateSubscription', data)
    },
}
