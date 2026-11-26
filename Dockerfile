FROM node:22-bookworm-slim AS build
WORKDIR /app
RUN npm install --global pnpm@10
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN VITE_PUBLIC_DATA_URL=/test-data/public.json pnpm build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/.output/public/ /usr/share/nginx/html/
COPY test-data/public.json /usr/share/nginx/html/test-data/public.json
