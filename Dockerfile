FROM node:22-alpine
WORKDIR /app
COPY server.js index.html phone.html package.json ./
COPY photos ./photos
ENV PORT=3000
EXPOSE 3000
USER node
CMD ["node", "server.js"]
