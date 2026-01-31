<template>
    <div class="min-h-screen flex flex-col bg-gray-950 text-gray-100">
        <!-- 🔹 只在 Client 渲染 Header，避免 SSR mismatch -->
        <ClientOnly>
            <HeaderNav />
        </ClientOnly>

        <main class="flex-1">
            <slot />
        </main>

        <footer class="border-t border-white/10 py-8">
            <UContainer
                class="text-sm text-gray-400 flex flex-wrap items-center justify-center gap-x-2 text-center"
            >
                <span>
                    © {{ new Date().getFullYear() }} VidaraEngine · All rights reserved.
                </span>
                <span class="text-gray-500">|</span>
                <span>
                    啟源數位科技有限公司
                    <a
                        href="https://www.sourcekode.com.tw"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="ml-1 text-primary hover:text-white transition"
                    >
                        Sourcekode Co., Ltd.
                    </a>
                </span>
                <span class="text-gray-500">|</span>
                <span>
                    <button
                        @click="goPrivacy"
                        class="text-gray-400 hover:text-teal-400 hover:underline transition-colors duration-300"
                    >
                        隱私權政策
                    </button>
                </span>
            </UContainer>
        </footer>

        <!-- 🔹 全域底部 Toast -->
        <GlobalToast ref="toast" />
    </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/store/auth'
import { ref, provide } from 'vue'
import HeaderNav from '@/components/HeaderNav.vue'
import GlobalToast from '@/components/UI/GlobalToast.vue'

// 路由導向
const router = useRouter()
const goPrivacy = () => {
    router.push('/policy/privacy')
}

// 提供全域 toast 存取
const toast = ref()
provide('toast', toast)

// 啟動時初始化登入狀態
const authStore = useAuthStore()
onMounted(() => {
    authStore.init()
})
</script>
