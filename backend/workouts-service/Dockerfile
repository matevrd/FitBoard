FROM node:22

WORKDIR /app
COPY package*.json ./
COPY workouts-service/package*.json ./workouts-service/
RUN npm install
RUN npm install --prefix ./workouts-service
COPY shared ./shared
COPY .env ./
COPY workouts-service ./workouts-service

EXPOSE 4003

CMD ["node", "workouts-service/src/index.js"]