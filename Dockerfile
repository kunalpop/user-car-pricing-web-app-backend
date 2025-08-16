# Base image
FROM node:20

# Create app directory
WORKDIR /app

# A wildcard is used to ensure both package.json AND package-lock.json are copied
COPY . .

# Install app dependencies
RUN npm install --force

# Creates a "dist" folder with the production build 
RUN npm run build

# Delete source folder to cut image size
RUN rm -rf ./src

# Expose the port on which the app will run
EXPOSE 5000


# Start the server using the production build
CMD ["npm", "run", "start:prod"]