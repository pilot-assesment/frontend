FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm test
RUN npm run build
FROM nginx:1.28-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
COPY --from=build /app/dist/seo-locations.conf /etc/nginx/seo-locations.conf
COPY --from=build /app/dist/seo-redirects.conf /etc/nginx/seo-redirects.conf
RUN rm /usr/share/nginx/html/seo-locations.conf /usr/share/nginx/html/seo-redirects.conf
EXPOSE 80
