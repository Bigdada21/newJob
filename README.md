# newJob

移动端优先的前端项目脚手架，基于 **React 19 + TypeScript + Vite 7 + Ant Design Mobile**，内置路由、状态管理、请求封装与移动端适配方案，开箱即用。

## 技术栈

| 能力     | 方案                                              |
| -------- | ------------------------------------------------- |
| 框架     | React 19                                          |
| 构建     | Vite 7 + @vitejs/plugin-react                     |
| 语言     | TypeScript 5（strict 模式）                       |
| UI 组件  | antd-mobile 5 + antd-mobile-icons                 |
| 路由     | React Router 7（createBrowserRouter + 懒加载）    |
| 状态管理 | Zustand 5（含 persist 持久化）                    |
| 网络请求 | Axios（拦截器 + 类型化封装）                      |
| 样式适配 | postcss-pxtorem + min(10vw, 50px) 根字号          |
| 测试     | Vitest + Testing Library + jsdom（覆盖率门禁）    |
| 主题     | 亮色 / 暗色切换（antd-mobile 官方变量 + persist） |
| PWA      | PNG 图标 + Web App Manifest                       |
| 组件引入 | `src/ui` 按需清单，避免全量样式打包               |

## 快速开始

环境要求：Node.js >= 20.19

```bash
git clone https://github.com/Bigdada21/newJob.git
cd newJob
npm install
npm run dev
```

浏览器打开 http://localhost:5173 ，建议用开发者工具切换到手机模式查看效果。

## 常用脚本

```bash
npm run dev          # 启动开发服务器（支持局域网访问）
npm run build        # TypeScript 检查 + 生产构建，输出到 dist/
npm run preview      # 本地预览 dist/ 构建产物
npm run typecheck    # 仅执行 TypeScript 检查
npm run test         # 运行单元测试（Vitest）
npm run test:watch   # 监听模式运行测试
npm run test:coverage # 测试并生成覆盖率报告
npm run lint         # ESLint 检查 + Prettier 格式检查
npm run format       # ESLint 自动修复 + Prettier 格式化
npm run analyze      # 构建并生成体积分析报告 dist/bundle-report.html
```

首次 `npm install` 会自动执行 `prepare` 脚本初始化 Husky hooks。

## 目录结构

```
src/
├── api/request.ts       # Axios 实例、token 注入、错误处理、get/post 封装
├── components/          # 通用组件：ScrollToTop / ErrorBoundary / DocumentTitle / PageSkeleton / ThemeSync
├── layouts/             # 页面布局（底部 TabBar）
├── pages/               # 业务页面：home / discover / mine
├── router/index.tsx     # 路由配置、页面懒加载与 handle.title
├── ui/index.ts          # antd-mobile 按需引入清单（业务统一从 @/ui 导入）
├── store/               # Zustand store：user / theme（均含 persist）
├── styles/global.css    # 全局重置、移动端适配、安全区与主题变量
├── test/                # 测试环境初始化与页面/布局集成测试
├── utils/storage.ts     # localStorage 安全读写 + token 管理
├── vite-env.d.ts        # 环境变量类型声明
├── App.tsx              # 应用入口（ErrorBoundary + ThemeSync + Suspense + RouterProvider）
└── main.tsx             # React 挂载 + antd-mobile 中文语言包

public/                  # favicon.svg + PNG 图标（192/512/maskable/apple-touch）+ manifest.webmanifest
```

测试文件就近命名 `*.test.ts(x)`，覆盖请求层、store、组件、页面与布局；运行 `npm run test:coverage` 查看覆盖率。

## 移动端适配说明

- `index.html` 配置 `viewport-fit=cover`，支持刘海屏 / 安全区。
- 按 **375px 宽设计稿** 直接写 `px`，构建时 PostCSS 自动转换为 `rem`（`rootValue: 37.5`），`node_modules` 内的第三方组件样式不转换。
- 根字号使用 `min(10vw, 50px)`：375px 屏幕上为 37.5px（与 375px 设计稿 1:1），320px 小屏等比缩小到 32px，大屏封顶 50px、内容最大宽度 500px 居中。
- 底部 TabBar 使用 `env(safe-area-inset-bottom)` 避开 iPhone 底部横条。
- 某个元素不想被转换时，给它加 `.no-rem` 类名。
- 骨架屏动画遵循系统 `prefers-reduced-motion` 设置，开启「减少动态效果」后自动停用。

## 环境变量

| 文件                        | 说明                                                                                                 |
| --------------------------- | ---------------------------------------------------------------------------------------------------- |
| `.env.development`          | 开发环境：`VITE_API_BASE_URL=/api` + `API_PROXY_TARGET`                                              |
| `.env.production`           | 生产环境，默认 `/api`（同域）；独立后端域名时改为完整地址                                            |
| `BASE_PATH`（构建环境变量） | 部署子路径时设置，如 `BASE_PATH=/newJob/ npm run build`；默认 `/`。非 `VITE_` 前缀，只在 Node 侧生效 |

**开发代理**：`vite.config.ts` 会把 `/api` 请求转发到 `API_PROXY_TARGET`（默认 `http://127.0.0.1:8080`）。请把它改成你的后端地址；若后端与前端不同域、或不需要代理，删除该行即可（此时 `/api` 会走 Vite 的 SPA 回退，返回 `index.html`——不要误当成接口响应）。该变量使用非 `VITE_` 前缀，只在 Node 侧生效，不会打进客户端产物。

生产环境不走 Vite，需要由 Nginx 等服务器把 `/api` 反代到后端，见下方「部署提示」。

新增**客户端**变量时，记得在 `src/vite-env.d.ts` 的 `ImportMetaEnv` 中补充类型声明。

## 开发约定

- 新页面放在 `src/pages/` 下，并在 `src/router/index.tsx` 中注册（推荐用 `lazy()` 懒加载），同时写明 `handle: { title: '页面名' }`：`DocumentTitle` 通过 `useMatches` 读取它生成浏览器标题，不需要再维护路径映射表。
- 业务组件统一从 `@/ui`（`src/ui/index.ts`）导入，不要直接写 `from 'antd-mobile'`：官方包把 barrel 与所有 CSS 标为 `sideEffects`，直接导入会把全部组件样式打进产物。新增组件时先在 `src/ui/index.ts` 登记。
- 业务请求统一走 `src/api/request.ts` 导出的 `get` / `post`，不要在组件里直接调用 axios。第三个参数可传 `RequestOptions`：`signal`（组件卸载时取消请求）与 `skipErrorToast`（关闭统一错误弹窗，自行处理）；基础地址缺省时回退为 `/api`。发现页的「请求演示（get /demo）」是一个接入示例，配合 `API_PROXY_TARGET` 可看到真实响应。
- 请求层已统一处理 401（清除 token + 提示）、错误文案映射与 2 秒内错误提示去重。`src/main.tsx` 已注册 401 回调（跳回入口页）；接入登录页后把该回调改成跳转登录即可：

  ```ts
  import { setUnauthorizedHandler } from '@/api/request'

  setUnauthorizedHandler(() => {
    void router.navigate('/login', { replace: true })
  })
  ```

- 命令式 `Toast.show` 不在 React 树内，拿不到 `ConfigProvider` 的上下文，`main.tsx` 用官方 `setDefaultConfig({ locale: zhCN })` 全局注册中文语言包，保证两者一致。

- token 读写统一走 `src/utils/storage.ts` 的 `getToken` / `setToken` / `removeToken`，不要直接操作 `localStorage`。
- 跨页面共享状态放在 `src/store/` 中，使用 Zustand 的 `create` 创建；需要持久化的 store 用 `persist` 中间件。
- 通用样式写进 `src/styles/global.css`，组件私有样式就近书写。
- 暗色模式由 `ThemeSync` 同步 `useThemeStore`，同时设置 `html[data-theme='dark']`（业务变量）与 `html[data-prefers-color-scheme='dark']`（触发 antd-mobile 官方暗色变量），并同步 `theme-color` 与 iOS 状态栏样式。store 写入 persist 数据时会额外写一个扁平 key `newjob-theme`（`'light'` / `'dark'`），`index.html` 的内联脚本只读这个 key，不解析 zustand 内部结构，避免升级后首屏闪白。新增自定义颜色时用 CSS 变量，不要写死色值。
- 错误边界分两层：顶层 `ErrorBoundary` 兜底整页异常，页面级边界包住 `TabBarLayout` 的 `<Outlet />`，单个页面报错只替换内容区、底部 TabBar 仍可切换。页面级 `retry` 是局部重渲染，不刷新整页。
- 代码质量由 ESLint（flat config，见 `eslint.config.js`）把关，格式由 Prettier 统一；`npm run lint` 同时跑两者，CI 中也会执行。提交前的 lint-staged 会先 `eslint --fix` 再 `prettier --write`，ESLint 错误在提交阶段就会被拦下，不会拖到 CI。
- `tsconfig.app.json` 在 `strict` 之外还开启了 `noUncheckedIndexedAccess`（索引访问需处理 `undefined`）与 `verbatimModuleSyntax`（类型导入必须写 `import type`）。
- 单元测试用 Vitest + Testing Library，文件就近命名为 `*.test.ts(x)`；`npm run test` 运行，`npm run test:coverage` 生成覆盖率。`vitest.config.ts` 配置了覆盖率阈值（语句/行 80%、分支 85%、函数 80%），CI 跑 `test:coverage`，低于阈值直接失败。`DocumentTitle` / `TabBarLayout` 依赖 `useMatches`，相关测试需用 `createMemoryRouter` 渲染。
- 需要查看打包体积分布时运行 `npm run analyze`，报告输出到 `dist/bundle-report.html`（已被 git 忽略）。

## 提交规范与 CI

- 提交信息必须遵循 [Conventional Commits](https://www.conventionalcommits.org/)：`type(scope): subject`，例如 `feat: add login`、`fix(api): handle 401`。
- 允许的类型：`feat` / `fix` / `perf` / `refactor` / `docs` / `style` / `test` / `build` / `ci` / `chore` / `revert`。
- 本地由 Husky + commitlint 校验提交信息（`.husky/commit-msg`），由 lint-staged + Prettier 在提交前格式化暂存文件（`.husky/pre-commit`）。规则见 `commitlint.config.js` 和 `.prettierrc.json`。
- 紧急情况下可用 `git commit --no-verify` 跳过本地校验，但服务端规则集仍会拦截不合规提交。
- `.github/workflows/ci.yml` 在 `main` 的 push 和 PR 上依次运行 `npm ci`、`npm run test:coverage`（含覆盖率门禁）、`npm run lint`（含 Prettier 检查）、`npm run build`。配置了 `concurrency`（同分支只保留最新一次运行）、`permissions: contents: read`（最小权限）与 `timeout-minutes: 15`。在 GitHub 分支规则集中把状态检查 `build` 设为必需，即可拦截测试 / 构建不通过的 PR。

## 部署提示

项目使用 `BrowserRouter`，且生产环境 API 走同域 `/api`。Nginx 需要同时配置 404 回退与接口反向代理：

```nginx
server {
  listen 80;
  root /usr/share/nginx/html;   # 指向 dist/
  index index.html;

  # 业务接口转发到后端服务（改成实际地址）
  location /api/ {
    proxy_pass http://127.0.0.1:8080;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
  }

  # 前端路由回退
  location / {
    try_files $uri $uri/ /index.html;
  }
}
```

若前后端不同域，把 `.env.production` 的 `VITE_API_BASE_URL` 改为完整地址（如 `https://api.example.com`），并自行处理 CORS，此时可去掉上面的 `location /api/`。

构建产物在 `dist/`，直接部署该目录即可。PWA 图标为 `public/` 下的 PNG，部署时确保 `/manifest.webmanifest` 与图标可访问。

**部署到子路径**（如 GitHub Pages 的 `/newJob/`）：

```bash
BASE_PATH=/newJob/ npm run build
```

`index.html` 中的 public 资源用 `%BASE_URL%` 前缀，Vite 会按 `base` 重写；`manifest.webmanifest` 里的 `start_url` / `scope` / 图标路径用相对路径（相对于 manifest 自身 URL），因此子路径下也能正确解析。Nginx 的 `try_files` 回退目标也要相应改为 `/newJob/index.html`。
