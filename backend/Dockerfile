FROM node:23-alpine

WORKDIR /usr/src/app

# Copy package files and install dependencies
COPY yarn.lock package.json ./

RUN yarn install
RUN yarn global add @nestjs/cli@11.0.0

# Copy the entire source code
COPY . /usr/src/app

#RUN yarn build

EXPOSE 9000

# Use nodemon to watch for file changes
CMD [ "node", "dist/src/main" ]
