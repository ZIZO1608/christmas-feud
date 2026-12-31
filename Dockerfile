FROM node:22-alpine
WORKDIR /app
COPY server.js vote.js questions.js index.html phone.html host.html vote.html results.html results.js fonts.css package.json ./
COPY photos ./photos
COPY vo ./vo
# votes are saved here: mount a persistent volume on /data or a new deploy erases them
RUN mkdir -p /data && chown node:node /data
ENV DATA_DIR=/data
ENV PORT=3000
EXPOSE 3000
USER node
CMD ["node", "server.js"]
