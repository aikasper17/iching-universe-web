<template>
    <transition name="fade-slide-up">
        <!-- 🔹 外層容器：固定於視窗底部中央，不受父層 transform 影響 -->
        <div
            v-if="visible"
            class="fixed inset-x-0 bottom-16 z-[9999] flex justify-center"
        >
            <div
                :class="[
                    'px-5 py-3 rounded-xl shadow-lg text-sm font-medium flex items-center gap-2',
                    themeClasses[type],
                ]"
            >
                <Icon :icon="iconMap[type]" class="w-5 h-5" />
                <span>{{ message }}</span>
            </div>
        </div>
    </transition>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Icon } from '@iconify/vue'

// 🔹 狀態
const visible = ref(false)
const message = ref('')
const type = ref<'success' | 'error' | 'warning' | 'info'>('info')

// 🔹 主題樣式
const themeClasses = {
    success: 'bg-green-500 text-white',
    error: 'bg-red-500 text-white',
    warning: 'bg-yellow-400 text-gray-900',
    info: 'bg-blue-500 text-white',
}

// 🔹 Icon 對應表
const iconMap = {
    success: 'mdi:check-circle-outline',
    error: 'mdi:alert-circle-outline',
    warning: 'mdi:alert-outline',
    info: 'mdi:information-outline',
}

// 🔹 顯示 toast
function showToast(msg: string, duration = 3000, toastType: typeof type.value = 'info') {
    message.value = msg
    type.value = toastType
    visible.value = true

    // 🔹 自動關閉前先清除舊的 timer，避免重疊
    clearTimeout((showToast as any)._timer)
    ;(showToast as any)._timer = setTimeout(() => {
        visible.value = false
    }, duration)
}

// 🔹 對外暴露方法，方便外部呼叫
defineExpose({ showToast })
</script>

<style scoped>
/* 🔹 淡入與上滑動畫 */
.fade-slide-up-enter-active,
.fade-slide-up-leave-active {
    transition: all 0.3s ease;
}
.fade-slide-up-enter-from,
.fade-slide-up-leave-to {
    opacity: 0;
    transform: translateY(20px);
}
</style>
