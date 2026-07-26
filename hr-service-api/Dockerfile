# 1. Gunakan image Node.js versi LTS yang ringan (Alpine Linux)
FROM node:20-alpine

# 2. Working directory di dalam container
WORKDIR /app

# 3. Copy manifest package terlebih dahulu untuk efisiensi cache Docker layer
COPY package*.json ./

# 4. Install dependencies for production (abaikan dulu devDependencies agar image kecil)
RUN npm ci --only=production

# 5. Salin seluruh source code aplikasi ke dalam container
COPY . .

# 6. Expose port sesuai port aplikasi Express(default: 3000)
EXPOSE 3002

# 7. Jalankan aplikasi menggunakan 'node', jangan 'npm start'
# agar sinyal SIGTERM/SIGINT untuk Graceful Shutdown bisa catch oleh Node.js
CMD ["node", "index.js"]