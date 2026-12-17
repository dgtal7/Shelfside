FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends tesseract-ocr tesseract-ocr-jpn tesseract-ocr-jpn-vert zbar-tools openssl fonts-dejavu-core imagemagick && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY public public
COPY src src
RUN npm run build && npm test
USER node
CMD ["node","src/server.ts"]
