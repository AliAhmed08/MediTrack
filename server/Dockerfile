# Backend container - Node.js/Express API (patients) with nodemon
# auto-restart on file changes.
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5000

CMD ["npm", "run", "dev"]
