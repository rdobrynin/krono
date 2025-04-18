FROM node:20.9.0 AS production

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

WORKDIR /usr/src/api

COPY package.json .
COPY yarn.lock .

RUN yarn install --production=true

COPY . .

RUN yarn build

CMD ["sh", "-c", "yarn start:prod"]
