FROM node:24-slim

# Prisma のマイグレーション（スキーマエンジン）が OpenSSL を使う
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*

# 依存パッケージは /opt/node_modules に入れ、ソースは /opt/app にマウントする。
# 手元（ホスト側）で npm install しなくても動くようにするため。
WORKDIR /opt
COPY package.json package-lock.json ./
RUN npm ci
ENV PATH=/opt/node_modules/.bin:$PATH

WORKDIR /opt/app
COPY . .
RUN prisma generate

EXPOSE 3000
CMD ["sh", "./start.sh"]
