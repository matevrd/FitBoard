FROM node:22

WORKDIR /app
COPY package*.json ./auth-service/
RUN npm install --prefix ./auth-service
COPY shared ./shared
COPY .env ./
COPY auth-service ./auth-service
RUN npm install @supabase/supabase-js
RUN npm install dotenv

EXPOSE 4001

CMD ["node", "auth-service/src/index.js"]
