<template>
    <header class="sticky top-0 z-30 bg-gray-950/80 backdrop-blur border-b border-white/10">
        <UContainer class="flex items-center justify-between h-16 px-4 sm:px-6">
            <!-- 左側 Logo -->
            <div class="flex items-center gap-2">
                <Icon name="mdi:play-circle" class="w-7 h-7 text-white" />
                <NuxtLink to="/" class="font-semibold tracking-wide text-white text-base">
                    VidaraEngine
                </NuxtLink>
            </div>

            <!-- 中間導覽列（桌機版） -->
            <nav class="hidden md:flex items-center gap-6 text-sm text-gray-300 ml-auto mr-8">
                <!-- 固定項 -->
                <NuxtLink to="/categories/crowdfunding" class="hover:text-white">募資課程</NuxtLink>
                <NuxtLink to="/teachers" class="hover:text-white">人氣講師</NuxtLink>
                <NuxtLink to="/about" class="hover:text-white">關於</NuxtLink>
            </nav>

            <!-- 右側功能列 -->
            <div class="flex items-center gap-2">
                <!-- 購物車 icon -->
                <button
                    @click="goCart"
                    class="relative flex items-center justify-center w-9 h-9 rounded-full border border-white/40 text-white hover:bg-white/10 transition overflow-visible"
                    aria-label="購物車"
                >
                    <Icon name="mdi:cart-outline" class="w-5 h-5" />

                    <!-- 購物車數量 -->
                    <span
                        v-if="cartItemCount > 0"
                        class="absolute top-0 right-0 translate-x-[30%] -translate-y-[30%] bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[16px] h-[16px] flex items-center justify-center shadow-md"
                    >
                        {{ cartItemCount }}
                    </span>
                </button>

                <!-- 🕓 載入中狀態（防閃） -->
                <div v-if="authLoading" class="flex items-center gap-2">
                    <div class="w-16 h-5 bg-gray-700/40 rounded animate-pulse"></div>
                </div>

                <!-- 🔹 登入按鈕（未登入時顯示） -->
                <button
                    v-else-if="!isLogged"
                    @click="goLogin"
                    class="bg-teal-500 hover:bg-teal-600 text-white px-3 py-1.5 rounded-lg font-medium transition shadow-sm hover:shadow-teal-500/30"
                >
                    登入
                </button>

                <!-- 🔹 已登入時顯示使用者名稱與登出 -->
                <div v-else class="flex items-center gap-3 text-white">
                    <button
                        @click="goMember"
                        class="text-sm font-medium underline underline-offset-4 hover:text-teal-400 transition"
                    >
                        {{ siteStore.userInfo?.name || '使用者' }}
                    </button>
                    <button
                        @click="handleLogout"
                        class="text-sm font-medium underline underline-offset-4 hover:text-teal-400 transition"
                    >
                        登出
                    </button>
                </div>

                <!-- 三條線（手機版專用） -->
                <button
                    class="md:hidden flex items-center justify-center w-9 h-9 rounded-md border border-white/30 text-white hover:bg-white/10 transition"
                    @click="isMenuOpen = !isMenuOpen"
                    aria-label="開啟選單"
                >
                    <Icon v-if="!isMenuOpen" name="mdi:menu" class="w-6 h-6" />
                    <Icon v-else name="mdi:close" class="w-6 h-6" />
                </button>
            </div>
        </UContainer>

        <!-- 手機版下拉選單 -->
        <transition name="fade">
            <div
                v-if="isMenuOpen"
                class="md:hidden bg-gray-950 border-t border-white/10 flex flex-col items-start py-4 px-6 space-y-4"
            >
                <!-- 固定項 -->
                <NuxtLink @click="closeMenu" to="/categories/crowdfunding" class="hover:text-teal-400">募資課程</NuxtLink>
                <NuxtLink @click="closeMenu" to="/teachers" class="hover:text-teal-400">人氣講師</NuxtLink>
                <NuxtLink @click="closeMenu" to="/about" class="hover:text-teal-400">關於</NuxtLink>
            </div>
        </transition>
    </header>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useSiteStore } from '@/store/site'
import { useAuthStore } from '@/store/auth'

const router = useRouter()
const siteStore = useSiteStore()
const authStore = useAuthStore()

const isMenuOpen = ref(false)
const closeMenu = () => (isMenuOpen.value = false)

const goLogin = () => router.push('/auth/login')
const goCart = () => router.push('/cart/')
const goMember = () => router.push('/member/')

const cartItemCount = computed(() => siteStore.userInfo?.cartItemCount || 0)

// 登入狀態與載入中判斷
const isLogged = computed(() => siteStore.isLogged)
const authLoading = computed(() => authStore.loading)

// 登出動作
const handleLogout = () => {
    siteStore.handleLogout()
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.25s;
}
.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>
