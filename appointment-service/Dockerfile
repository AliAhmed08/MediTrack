# Appointment container - independent microservice with its own Node.js
# process, running Express + nodemon for auto-restart on file changes.
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5001

CMD ["npm", "run", "dev"]
