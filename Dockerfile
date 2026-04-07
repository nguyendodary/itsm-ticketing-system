# Stage 1: Build frontend
FROM node:20-alpine AS frontend-builder

WORKDIR /app/frontend

COPY frontend/package*.json ./
RUN npm install

COPY frontend/ ./
RUN npm run build

# Stage 2: Backend
FROM node:20-alpine

WORKDIR /app/backend

# Install Python and build tools for sqlite3
RUN apk add --no-cache python3 make g++

COPY backend/package*.json ./
RUN npm install --production

COPY backend/ ./

# Copy built frontend from stage 1
COPY --from=frontend-builder /app/frontend/dist ./dist

EXPOSE 5000

CMD ["node", "server.js"]
