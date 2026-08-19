FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN if [ -f package.json ]; then npm install; fi

COPY . .

EXPOSE 3000

CMD ["sh", "-c", "if [ -f package.json ]; then npm run dev; else echo 'No package.json found yet — scaffold your Next.js app in ./frontend'; sleep infinity; fi"]