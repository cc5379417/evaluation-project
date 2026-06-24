FROM node:20-slim

WORKDIR /app

# התקנת openssl הנדרשת עבור פריזמה בתוך מערכת דביאן
RUN apt-get update -y && apt-get install -y openssl

COPY package*.json ./
RUN npm install

COPY tsconfig.json ./
COPY prisma ./prisma
COPY src ./src

# עוקף את חסימת ה-SSL של נטפרי מול שרתי פריזמה בזמן הבנייה
ENV NODE_TLS_REJECT_UNAUTHORIZED=0

RUN npm run prisma:generate
RUN npm run build

COPY entrypoint.sh ./
RUN chmod +x entrypoint.sh

CMD ["./entrypoint.sh"]