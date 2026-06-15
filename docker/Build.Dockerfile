FROM node:14.15.4

WORKDIR /app

COPY package*.json ./
COPY ../.npmrc ./

RUN npm ci

COPY . .

ENV CONTOUR_DEBUG_MODE=false

RUN npm run build -- --profile=false

RUN PACKAGE_VERSION=$(cat package.json \
    | grep version \
    | head -1 \
    | awk -F: '{ print $2 }' \
    | sed 's/[",]//g' \
    | tr -d '[[:space:]]') && \
    echo $PACKAGE_VERSION > version.txt

CMD ["echo", "Build completed. Artifacts are in dist/ directory."]
