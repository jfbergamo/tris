# arm32v7/node:24 -> immagine per sistemi ARM a 32-bit (es. Raspberry Pi)
# FROM arm32v7/node:24
# node:24 immagine per tutti gli altri sistemi
FROM node:24

WORKDIR /app

COPY . /app/

RUN npm install
RUN npm run sass

EXPOSE 8080

CMD ["node", "index.js"]