FROM node:20-bullseye
WORKDIR /app
COPY . /app
RUN apt-get update -y && apt-get install -y ffmpeg
RUN npm install --production
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 CMD ["node", "src/bin/healthcheck.js"]
CMD ["node", "index.js"]
