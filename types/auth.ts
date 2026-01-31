import type { User } from './user';

export interface LoginResponse {
    message: string
    token?: string
    user?: User
    userName?: string
}

export interface LoginRequest {
    password: string
    account: string
    customerUserName: string
}

// 忘記密碼
export interface ForgotResponse {
    success: boolean
    message: string
}

export interface ForgotRequest {
    email: string
    customerUserName: string
}

// 註冊
export interface RegisterResponse {
    user: User
    token: string
}

export interface RegisterRequest {
    name: string
    email: string
    password: string
    customerUserName: string
}

// 請求發信
export interface SendVerifyEmailRequest {
    customerUserName: string
}

export interface SendVerifyEmailResponse {
    status: boolean
    message: string
}

// 驗證
export interface VerifyEmailRequest {
    id: number
    code: string
}

export interface VerifyEmailResponse {
    isVerified: boolean
    error?: string
}

// 更換密碼
export interface ChangePasswordRequest {
    userId: number
    oldPassword: string
    newPassword: string
    customerUserName: string
}

export interface ChangePasswordResponse {
    success: boolean
    message: string
    token?: string
}

// 訂閱
export interface SubscriptionResponse {
    message: string                    // 訂單建立或狀態訊息
    plan: string                       // 訂閱方案代碼（BASIC / PLUS / PREMIUM）
    expireAt: string                   // 訂閱到期日 ISO 字串
    ecpayPaymentForm?: string | null   // 綠界付款表單 HTML（可選）
}

export interface SubscriptionRequest {
    customerId: number
    planCode: string
}
