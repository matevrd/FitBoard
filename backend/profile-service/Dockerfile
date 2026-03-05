FROM node:22

WORKDIR /app
COPY profile-service/package*.json ./profile-service/
RUN npm install --prefix ./profile-service
RUN npm install jsonwebtoken
RUN npm install @supabase/supabase-js
RUN npm install dotenv

EXPOSE 4002

CMD ["node", "profile-service/src/index.js"]


