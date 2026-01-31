<template>
    <UContainer class="py-20 text-center">
        <section id="intro" class="text-gray-200">
            <h1 class="text-4xl font-bold mb-6">
                {{ isMobile ? 'SourceKode 官網 (Mobile)' : 'SourceKode 官方網站' }}
            </h1>
            <p class="text-lg leading-relaxed text-gray-400">
                建構未來創作者與開發者的核心基地。<br />
                我們正在打造一個結合技術、創意與教育的生態系。
            </p>
        </section>
    </UContainer>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

// --------------------------------------------
// 🔹 響應式裝置判斷（手機 / 桌機）
// --------------------------------------------
const isMobile = ref(false)

const updateIsMobile = () => {
    if (process.client) {
        isMobile.value = window.innerWidth < 768
    }
}

onMounted(() => {
    updateIsMobile()
    window.addEventListener('resize', updateIsMobile)
})

onUnmounted(() => {
    window.removeEventListener('resize', updateIsMobile)
})
</script>

<style scoped>
section {
    min-height: 60vh;
}
</style>
