# OmniData Enterprise MDM - Multi-Stage Production Dockerfile
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM python:3.12-slim AS runner
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    nodejs \
    npm \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install Python requirements
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend app
COPY app/ ./app/
COPY run_all.py run.py ./

# Copy built frontend
COPY --from=frontend-builder /app/frontend ./frontend

EXPOSE 8000 3000

ENV PYTHONUNBUFFERED=1
ENV NODE_ENV=production

CMD ["python", "run_all.py"]
