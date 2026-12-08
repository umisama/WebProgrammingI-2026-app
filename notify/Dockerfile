FROM node:24-slim
WORKDIR /opt/notify
COPY package.json package-lock.json ./
RUN npm ci
COPY server.js ./
EXPOSE 4100
CMD ["node", "server.js"]
