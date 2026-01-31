// utils/validators.ts

/**
 * 驗證電子信箱格式是否正確
 * @param email 電子信箱字串
 * @returns {boolean} true = 格式正確
 */
export const isValidEmail = (email: string): boolean => {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailPattern.test(email.trim())
}

/**
 * 驗證密碼格式是否符合規則：
 * - 至少 8 碼
 * - 至少包含 1 個英文字母與 1 個數字
 * @param password 密碼字串
 * @returns {boolean} true = 格式正確
 */
export const isValidPassword = (password: string): boolean => {
    const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/
    return passwordPattern.test(password)
}
