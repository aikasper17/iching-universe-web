// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  css: [
    '~/assets/css/tailwind.css',
    "swiper/css/bundle",
    "vue3-carousel/dist/carousel.css",

  ],
  modules: [// 登入狀態持久化插件
  [
    '@pinia/nuxt',
    {
      autoImports: [
        'defineStore',
        ['defineStore', 'definePiniaStore'],
      ],
    },
  ], // persisted state 支援（保持登入狀態）
  'pinia-plugin-persistedstate/nuxt', '@nuxt/image-edge', '@nuxt/ui','nuxt-icon'],

  // 設定 public 環境變數供前端使用
  runtimeConfig: {
      public: {
            apiUrl: process.env.NUXT_PUBLIC_API_URL || '',
            apiKey: process.env.API_KEY || '',
            adminUrl: process.env.NUXT_PUBLIC_ADMIN_PANEL_URL || '',
            customerUsername: process.env.NUXT_PUBLIC_CUSTOMER_USERNAME || '',
            customerCodename: process.env.NUXT_PUBLIC_CUSTOMER_CODENAME || '',
            cdnPrefix: process.env.NUXT_PUBLIC_CDN_PREFIX || '',
      },
  },

  // compatibilityDate 建議
  nitro: {
    compatibilityDate: "2025-05-27",
    publicAssets: [
      {
        dir: './.output/public',  // ← 這一行最關鍵
        baseURL: '/_nuxt/',       // ← 對應瀏覽器裡看到的 URL 路徑
      },
    ],
  },

  vite: {
    build: {
      cssCodeSplit: true, // ✅ 強制分離 CSS
    },
    css: {
      preprocessorOptions: {
        scss: {
          quietDeps: true, // 關閉 bootstrap 的 sass 警告
        },
      },
    },
  },

    app: {
        head: {
            title: 'VidaraEngine',
            meta: [
                {
                    name: 'description',
                    content: '打造你的影音課程平台 · 支援募資、口碑、即時上課三大模式',
                },
            ],
            link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }],
        },
    },
});