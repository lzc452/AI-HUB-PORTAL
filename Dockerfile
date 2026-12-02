# 基础镜像与 npm registry 均可被构建参数覆盖；默认值为生产固定版本。
# 本地离线构建可传入本机已缓存的等价基础镜像（见 compose.local.yaml）。
ARG NODE_IMAGE=node:22-alpine
ARG NGINX_IMAGE=nginx:1.27-alpine
ARG NPM_CONFIG_REGISTRY=

FROM ${NODE_IMAGE} AS build
ARG NPM_CONFIG_REGISTRY=
WORKDIR /app
COPY package.json package-lock.json ./
RUN if [ -n "${NPM_CONFIG_REGISTRY}" ]; then npm config set registry "${NPM_CONFIG_REGISTRY}"; fi \
  && npm ci --ignore-scripts --no-audit --no-fund --maxsockets=3
COPY . .
RUN npm rebuild esbuild && npm run build

FROM ${NGINX_IMAGE}
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/client /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1/healthz || exit 1
