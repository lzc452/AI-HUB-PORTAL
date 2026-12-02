# AI Hub 三平台本地启动手册（Docker / 手动）

> 适用仓库：
>
> `AI-HUB-SERVER`
>
> 、
>
> `AI-HUB-PLATFORM`
>
> 、
>
> `AI-HUB-PORTAL`
>
> 。以下命令以 Windows PowerShell 7 为例，仅用于本地开发与联调。
> 三平台完整联调统一使用 
>
> `http://127.0.0.1:18080`
>
> 。本机 
>
> `8080`
>
>  被既有 
>
> `deploy/sso-keycloak`
>
>  占用，不要停止或修改该项目。

## 1. 启动方式怎么选



| 目标             | 推荐方式                     | 说明                                                      |
| -------------- | ------------------------ | ------------------------------------------------------- |
| 三平台完整联调        | SERVER 一键脚本              | 启动依赖容器、API、Worker、两份前端产物和统一网关                           |
| 只启动后端          | SERVER Docker Compose    | 启动 API、Worker、PostgreSQL、Garage、ClamAV、Prometheus 和后端代理 |
| 只开发后端          | SERVER 手动启动              | 基础设施运行在 Docker，API 与 Worker 运行在宿主机                      |
| 只开发 Console    | PLATFORM 手动启动            | Vite 热更新，`/internal` 代理到 `127.0.0.1:3001`               |
| 只开发 Portal     | PORTAL 手动启动              | Vite 热更新，`/internal`、`/v1` 代理到 `127.0.0.1:3001`         |
| 验证前端 Docker 镜像 | PLATFORM / PORTAL Docker | 仅做静态页面与健康检查预览，不承接完整 API 联调                              |

**推荐先使用一键脚本完成三平台联调。** 两个前端独立 Docker 镜像的 Nginx 配置只提供静态文件，没有 `/internal` 反向代理；页面能打开不代表登录和业务接口已经连通。

## 2. 前置准备

### 2.1 软件与目录



* PowerShell 7。

* Node.js 24.15.0（仓库要求 Node.js > 18）。

* Corepack，SERVER 与 PLATFORM 固定使用 `pnpm@10.34.5`。

* npm，PORTAL 使用 `package-lock.json`。

* Rancher Desktop（dockerd/moby，关闭 Kubernetes）或其他可用的 Linux 容器引擎。

* Docker Compose v2。

三个仓库默认放在以下位置：



| 平台       | 本地目录                           | 主要内容                                |
| -------- | ------------------------------ | ----------------------------------- |
| SERVER   | `D:\workspace\AI-HUB-SERVER`   | NestJS API、Outbox Worker、数据库迁移与种子数据 |
| PLATFORM | `D:\workspace\AI-HUB-PLATFORM` | Console 前端，部署路径 `/console/`         |
| PORTAL   | `D:\workspace\AI-HUB-PORTAL`   | 员工门户前端，部署路径 `/`                     |

### 2.2 一次性安装依赖



```
Set-Location D:\workspace\AI-HUB-SERVER
corepack pnpm@10.34.5 install --frozen-lockfile

Set-Location D:\workspace\AI-HUB-PLATFORM
corepack pnpm@10.34.5 install --frozen-lockfile

Set-Location D:\workspace\AI-HUB-PORTAL
npm install
```

修改过依赖锁文件后，需要重新执行对应平台的安装命令。

### 2.3 默认端口



| 端口              | 用途                                 |
| --------------- | ---------------------------------- |
| `18080`         | 三平台统一网关入口                          |
| `3001`          | SERVER API 宿主进程                    |
| `9464`          | SERVER Worker metrics              |
| `15432`         | 本地统一栈 PostgreSQL 宿主端口，容器内仍为 `5432` |
| `3900` / `3903` | Garage S3 / admin                  |
| `4173`          | PORTAL Vite 或独立 Docker 静态预览        |
| `5173`          | PLATFORM Vite 或独立 Docker 静态预览      |
| `13900`         | 可选 mock vLLM，仅模型网关联调使用             |

检查端口占用：



```
Get-NetTCPConnection -State Listen -LocalPort 18080,3001,9464,15432,4173,5173 `
  -ErrorAction SilentlyContinue
```

## 3. 三平台一键联调（推荐）

该脚本按 `deps → db → services → frontend → gateway → health` 顺序执行：Docker 启动基础依赖，宿主机启动 API 与 Worker，构建两份前端产物，最后启动 Nginx 统一网关并执行健康检查。



```
Set-Location D:\workspace\AI-HUB-SERVER
pwsh scripts\local-stack.ps1
```

前端源码变更后，强制重新构建产物：



```
pwsh scripts\local-stack.ps1 -RebuildFrontend
```

只重新执行网关与健康检查：



```
pwsh scripts\local-stack.ps1 -PhaseCsv gateway,health
```

验证入口：



```
Invoke-WebRequest http://127.0.0.1:18080/healthz -UseBasicParsing
Invoke-RestMethod http://127.0.0.1:18080/internal/health/live
Invoke-RestMethod http://127.0.0.1:18080/internal/health/ready
Invoke-RestMethod http://127.0.0.1:18080/internal/portal/home
```

浏览器访问：



* Portal：`http://127.0.0.1:18080`

* Console：`http://127.0.0.1:18080/console/`

* API 就绪检查：`http://127.0.0.1:18080/internal/health/ready`

本地演示账号：



| 员工 ID              | 角色            | 密码                      |
| ------------------ | ------------- | ----------------------- |
| `DEMO-EMPLOYEE`    | `employee`    | `Demo-Employee-2026!`   |
| `DEMO-SUPER-ADMIN` | `super_admin` | `Demo-SuperAdmin-2026!` |

这些账号仅用于本地演示，不得用于生产。

停止统一栈时，先在 API、Worker 所在终端按 `Ctrl+C`；如果进程由脚本在后台启动，只结束本项目的 `3001`、`9464` 进程。然后停止专用 Compose 项目并保留数据卷：



```
Set-Location D:\workspace\AI-HUB-SERVER
docker compose -p ai-hub-local `
  -f compose.yaml -f compose.dev.yaml -f compose.local-gateway.yaml down
```

不要在常规停止时执行 `down -v`，也不要清理其他项目的容器、卷或镜像。

## 4. AI-HUB-SERVER

### 4.1 Docker 启动完整后端

首次运行时创建本地环境文件；已有 `.env` 时不要覆盖：



```
Set-Location D:\workspace\AI-HUB-SERVER
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

本机使用 `18080` 和 `15432`，避开已有的 `8080`、`5432`：



```
$env:PROXY_HOST_PORT = "18080"
$env:POSTGRES_PORT = "15432"

docker compose -f compose.yaml -f compose.dev.yaml `
  up -d --build --wait --wait-timeout 600

docker compose -f compose.yaml -f compose.dev.yaml ps
```

开发模式 API 容器会自动执行 `init:dev`，包括数据库迁移、演示账号和业务演示数据。ClamAV 首次加载病毒库较慢，首次启动可适当延长等待时间。

验证：



```
Invoke-WebRequest http://127.0.0.1:18080/healthz -UseBasicParsing
Invoke-RestMethod http://127.0.0.1:18080/internal/health/ready
```

查看日志与停止：



```
docker compose -f compose.yaml -f compose.dev.yaml logs -f api worker proxy

docker compose -f compose.yaml -f compose.dev.yaml down
```

说明：该 Compose 只启动后端，根路径 `/` 返回 404 属于预期。当前 `compose.dev.yaml` 未向 API 容器透传 `PUBLIC_ORIGIN`，需要浏览器登录和写操作时，优先使用第 3 节的统一联调脚本。

### 4.2 手动启动 API 与 Worker

手动模式仍用 Docker 启动 PostgreSQL、Garage、ClamAV，API 与 Worker 直接运行在 Windows 宿主机。如果完全不用 Docker，需要自行安装并配置这些基础依赖，再调整连接地址，本文不展开。

在 SERVER 目录执行公共环境和基础设施启动：



```
Set-Location D:\workspace\AI-HUB-SERVER

$env:NODE_ENV = "development"
$env:API_PORT = "3001"
$env:POSTGRES_PORT = "15432"
$env:DATABASE_URL = "postgres://ai_hub:ai_hub_local_only@127.0.0.1:15432/ai_hub"
$env:COOKIE_SECRET = "ai-hub-local-cookie-secret-change-me"
$env:DEMO_DATA_ENABLED = "true"
$env:OBJECT_STORAGE_DRIVER = "disk"
$env:STORAGE_DIRECTORY = ".storage/artifacts"
$env:ARTIFACT_UPLOAD_ENABLED = "false"
$env:PUBLIC_ORIGIN = "http://127.0.0.1:18080"
$env:WORKER_METRICS_PORT = "9464"
$env:LLM_GATEWAY_HMAC_SECRET = "ai-hub-local-llm-hmac-secret-replace-me"

docker compose -f compose.yaml -f compose.dev.yaml `
  up -d --wait postgres garage clamav

corepack pnpm@10.34.5 migrate
corepack pnpm@10.34.5 seed:local
corepack pnpm@10.34.5 check:local
```

打开终端 A，先重新执行上述环境变量块中的 `$env:` 行，再启动 API：



```
Set-Location D:\workspace\AI-HUB-SERVER
corepack pnpm@10.34.5 --filter @ai-hub/api dev
```

打开终端 B，同样先重新执行上述环境变量块中的 `$env:` 行，再启动 Worker：



```
Set-Location D:\workspace\AI-HUB-SERVER
corepack pnpm@10.34.5 --filter @ai-hub/worker dev
```

如果不需要文件监听和自动重启，把 `dev` 改为 `start`。新增终端不会继承上一个 PowerShell 会话中设置的环境变量，不能省略上述设置。

验证：



```
Invoke-RestMethod http://127.0.0.1:3001/internal/health/live
Invoke-RestMethod http://127.0.0.1:3001/internal/health/ready
```

## 5. AI-HUB-PLATFORM（Console）

### 5.1 Docker 启动静态预览



```
Set-Location D:\workspace\AI-HUB-PLATFORM

docker build -f infra/docker/web.Dockerfile `
  -t ai-hub-platform:local .

docker run -d --rm --name ai-hub-platform-console `
  -p 127.0.0.1:5173:80 ai-hub-platform:local
```

验证与访问：



```
Invoke-WebRequest http://127.0.0.1:5173/healthz -UseBasicParsing
Invoke-WebRequest http://127.0.0.1:5173/console/ -UseBasicParsing
```

浏览器打开 `http://127.0.0.1:5173/console/`。查看日志和停止：



```
docker logs -f ai-hub-platform-console
docker stop ai-hub-platform-console
```

该镜像只提供 Console 静态页面，没有 `/internal` API 代理。完整登录与业务操作请通过统一入口 `http://127.0.0.1:18080/console/`。

### 5.2 手动启动 Vite

先确认 SERVER API 已在 `127.0.0.1:3001` 监听，然后执行：



```
Set-Location D:\workspace\AI-HUB-PLATFORM
corepack pnpm@10.34.5 install --frozen-lockfile
corepack pnpm@10.34.5 dev
```

访问 `http://localhost:5173/console/`。Vite 会将 `/internal` 请求代理到 `http://localhost:3001`；端口被占用时，以终端输出的实际地址为准。

用于统一网关时，不启动 Vite，改为构建静态产物：



```
corepack pnpm@10.34.5 build
```

产物目录为 `D:\workspace\AI-HUB-PLATFORM\dist`，统一网关会只读挂载该目录。

## 6. AI-HUB-PORTAL（员工门户）

### 6.1 Docker 启动静态预览



```
Set-Location D:\workspace\AI-HUB-PORTAL

docker compose -f compose.local.yaml build portal

docker run -d --rm --name ai-hub-portal `
  -p 127.0.0.1:4173:80 ai-hub-portal:local
```

验证与访问：



```
Invoke-WebRequest http://127.0.0.1:4173/healthz -UseBasicParsing
Invoke-WebRequest http://127.0.0.1:4173/ -UseBasicParsing
```

浏览器打开 `http://127.0.0.1:4173`。查看日志和停止：



```
docker logs -f ai-hub-portal
docker stop ai-hub-portal
```

该镜像只提供 Portal 静态页面，没有 `/internal`、`/v1` API 代理。完整登录与业务操作请通过统一入口 `http://127.0.0.1:18080`。

### 6.2 手动启动 Vite

连接本地 SERVER API：



```
Set-Location D:\workspace\AI-HUB-PORTAL
npm install
npm run dev
```

访问 `http://127.0.0.1:4173`。默认 `/internal`、`/v1` 请求会代理到 `http://127.0.0.1:3001`。

没有后端、只需要 fixtures 完整预览时：



```
Set-Location D:\workspace\AI-HUB-PORTAL
$env:VITE_PORTAL_USE_FIXTURES = "true"
npm run dev
```

`VITE_PORTAL_USE_FIXTURES=true` 只对当前 PowerShell 会话生效。恢复真实接口时关闭该终端，或执行：



```
Remove-Item Env:VITE_PORTAL_USE_FIXTURES -ErrorAction SilentlyContinue
```

用于统一网关时，构建静态产物：



```
npm run build
```

产物目录为 `D:\workspace\AI-HUB-PORTAL\dist\client`，统一网关会只读挂载该目录。

## 7. 常见问题



| 现象                           | 处理方式                                                           |
| ---------------------------- | -------------------------------------------------------------- |
| `8080` 被占用                   | 使用 `18080`，不要停止既有 `deploy/sso-keycloak`                        |
| `5432` 被占用                   | 统一栈使用 `15432`；容器内连接仍写 `postgres:5432`，宿主机连接写 `127.0.0.1:15432` |
| 前端 Docker 页面能开，接口失败          | 独立前端镜像只提供静态文件；改用 Vite 代理或统一网关                                  |
| 写操作返回 `CSRF_ORIGIN_REQUIRED` | 统一通过 `18080` 访问，确认宿主 API 的 `PUBLIC_ORIGIN` 与入口一致，修改后重启 API     |
| 前端修改后统一入口未更新                 | 执行 `pwsh scripts\local-stack.ps1 -RebuildFrontend`，不要只重启 Nginx |
| API 启动提示缺少环境变量               | 检查 `NODE_ENV`、`DATABASE_URL`、`COOKIE_SECRET`；新终端需重新设置环境变量      |
| `/v1` 返回 503                 | 未配置真实模型上游或 mock vLLM，不影响其他平台接口                                 |
| ClamAV 长时间不健康                | 首次病毒库加载较慢；等待后重新执行依赖启动命令                                        |
| 镜像拉取或构建失败                    | 检查容器引擎代理与基础镜像缓存；容器内 npm 可使用 npmmirror                          |

### 7.1 本机 `docker.exe` 被拒绝访问时

Rancher Desktop 自带的独立 Compose 插件可通过 npipe 使用。以下命令用于替代 SERVER 目录中的 `docker compose`：



```
$compose = "C:\Program Files\Rancher Desktop\resources\resources\win32\docker-cli-plugins\docker-compose.exe"

Set-Location D:\workspace\AI-HUB-SERVER
& $compose -H npipe:////./pipe/docker_engine `
  -f compose.yaml -f compose.dev.yaml ps
```

启动统一栈不需要手工改写这些命令，`scripts\local-stack.ps1` 已内置该插件路径和 npipe 参数。

## 8. 启动完成检查清单



* `http://127.0.0.1:18080/healthz` 返回成功。

* `/internal/health/live`、`/internal/health/ready` 返回成功。

* Portal 能打开，Console 能通过 `/console/` 打开。

* 使用本地演示账号登录后，列表、收藏或评论等实际业务链路可操作。

* API、Worker、前端和网关日志没有持续报错。

* 停止时保留数据卷，不触碰其他项目的容器与进程。