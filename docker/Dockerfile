FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
COPY ../.npmrc ./

RUN npm install --legacy-peer-deps

COPY . .

RUN rm -f .npmrc

ENV HOST=0.0.0.0

RUN if grep -q "Alpine Linux" /etc/os-release; then \
    echo "host.docker.internal host-gateway" >> /etc/hosts || true; \
    fi

EXPOSE 8081

CMD ["npm", "start"]
