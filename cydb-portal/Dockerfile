FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.31.8-alpine

# Apply available base-image package updates without retaining the package cache.
RUN apk upgrade --no-cache

# The unprivileged nginx user can write rendered templates to /tmp.
ENV NGINX_ENVSUBST_OUTPUT_DIR=/tmp

# Configure unprivileged operation, SPA routing, caching, and security headers.
COPY nginx.conf /etc/nginx/nginx.conf
COPY conf.d/default.conf /etc/nginx/conf.d/default.conf

# Render the middleware URL at startup so the same image can serve each environment.
COPY templates/runtime-config.js.template /etc/nginx/templates/runtime-config.js.template

# Include build-specific style hashes in the CSP without allowing arbitrary inline CSS.
COPY --from=build /app/node_modules/.tmp/security-headers.conf.template /etc/nginx/templates/security-headers.conf.template

# The nginx entrypoint sources executable .envsh files; validate and export the
# middleware origin before rendering the CSP template.
COPY --chmod=755 docker-entrypoint.d/15-middleware-origin.envsh /docker-entrypoint.d/15-middleware-origin.envsh
COPY --from=build /app/dist /usr/share/nginx/html

# OpenShift does not allow privileged ports like 80.
EXPOSE 8080

# OpenShift runs an arbitrary UID in group 0. No chown/chmod is needed because
# nginx.conf puts the pid file and temp dirs in /tmp and logs go to stdout.
USER nginx
