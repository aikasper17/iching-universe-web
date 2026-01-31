# ==========================================
# 🧱 Stage 1 — Build Nuxt App
# ==========================================
FROM node:20-bullseye AS builder

WORKDIR /app

# 複製 package 檔案以利快取
COPY package.json yarn.lock ./

# 安裝所有依賴（包含 devDependencies）
RUN yarn install --frozen-lockfile

# 再複製原始碼
COPY . .

# ===== 建立 Nuxt 3 正式版 Build =====
RUN yarn build

# ==========================================
# 🚀 Stage 2 — Runtime (Production)
# ==========================================
FROM node:20-slim AS runner

WORKDIR /app

# 複製 build 結果
COPY --from=builder /app/.output ./.output
# COPY package.json yarn.lock ./

# 僅安裝生產相依（不包含 dev）
# RUN yarn install --production --frozen-lockfile || true

# ===== Nitro Server =====
ENV NITRO_PORT=3000
ENV NITRO_HOST=0.0.0.0

EXPOSE 3000

# ===== 啟動 Nuxt 3 Nitro Server =====
CMD ["node", ".output/server/index.mjs"]
