FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm ci --omit=dev

# Copy built application
COPY .next ./.next
COPY public ./public

EXPOSE 3000

CMD ["npm", "start"]