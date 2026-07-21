# Frontend container - React SPA served by the Vite dev server with HMR.
FROM node:20-alpine

WORKDIR /app

# Install dependencies first so this layer is cached between builds
# unless package.json actually changes.
COPY package*.json ./
RUN npm install

# Source is bind-mounted over this in docker-compose for hot-reload,
# but we still copy it so `docker build` alone produces a runnable image.
COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "3000"]
