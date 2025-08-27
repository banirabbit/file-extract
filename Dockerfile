# ---- build stage ----
FROM node:20-alpine AS builder
WORKDIR /app

# 先拷贝依赖清单，最大化缓存
COPY package*.json ./
RUN npm ci

# 再拷贝源码并构建
COPY . .
# 如果你用的是 pnpm/yarn，自行替换命令
RUN npm run build

# ---- runner stage ----
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
# Next.js 默认监听 3000
EXPOSE 3000

# 只拷贝运行所需的最小集合（standalone + 静态资源 + public）
# 这些路径由 `output: 'standalone'` 生成
COPY --from=builder /app/.next/standalone ./    
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

# 如果需要运行时环境变量，可在 docker-compose.yml 里注入
CMD ["node", "server.js"]
