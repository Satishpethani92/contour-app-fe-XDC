FROM node:14-alpine

WORKDIR /app

COPY package*.json ./
COPY ../.npmrc ./

RUN npm ci

COPY . .

RUN rm -f .npmrc

ENV HOST=0.0.0.0

RUN if grep -q "Alpine Linux" /etc/os-release; then \
    echo "host.docker.internal host-gateway" >> /etc/hosts || true; \
    fi

EXPOSE 8081

CMD ["npm", "start"]
