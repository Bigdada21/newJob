# newJob

移动端优先的前端项目脚手架，基于 **React 19 + TypeScript + Vite 7 + Ant Design Mobile**，内置路由、状态管理、请求封装与移动端适配方案，开箱即用。

## 技术栈

| 能力     | 方案                                           |
| -------- | ---------------------------------------------- |
| 框架     | React 19                                       |
| 构建     | Vite 7 + @vitejs/plugin-react                  |
| 语言     | TypeScript 5（strict 模式）                    |
| UI 组件  | antd-mobile 5 + antd-mobile-icons              |
| 路由     | React Router 7（createBrowserRouter + 懒加载） |
| 状态管理 | Zustand 5（含 persist 持久化）                 |
| 网络请求 | Axios（拦截器 + 类型化封装）                   |
| 样式适配 | postcss-pxtorem + min(10vw, 50px) 根字号       |
| 测试     | Vitest + Testing Library + jsdom               |
| 主题     | 亮色 / 暗色切换（CSS 变量 + persist）          |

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
├── router/index.tsx     # 路由配置与页面懒加载
├── store/               # Zustand store：user / theme（均含 persist）
├── styles/global.css    # 全局重置、移动端适配、安全区与暗色主题变量
├── test/setup.ts        # 测试环境初始化
├── utils/storage.ts     # localStorage 安全读写 + token 管理
├── vite-env.d.ts        # 环境变量类型声明
├── App.tsx              # 应用入口（ErrorBoundary + ThemeSync + Suspense + RouterProvider）
└── main.tsx             # React 挂载 + antd-mobile 中文语言包

public/                  # favicon.svg / apple-touch-icon.svg / manifest.webmanifest
```

## 移动端适配说明

- `index.html` 配置 `viewport-fit=cover`，支持刘海屏 / 安全区。
- 按 **375px 宽设计稿** 直接写 `px`，构建时 PostCSS 自动转换为 `rem`（`rootValue: 37.5`），`node_modules` 内的第三方组件样式不转换。
- 根字号使用 `min(10vw, 50px)`：375px 屏幕上为 37.5px（与 375px 设计稿 1:1），320px 小屏等比缩小到 32px，大屏封顶 50px、内容最大宽度 500px 居中。
- 底部 TabBar 使用 `env(safe-area-inset-bottom)` 避开 iPhone 底部横条。
- 某个元素不想被转换时，给它加 `.no-rem` 类名。

## 环境变量

| 文件               | 说明                                                      |
| ------------------ | --------------------------------------------------------- |
| `.env.development` | 开发环境，`VITE_API_BASE_URL=/api`                        |
| `.env.production`  | 生产环境，默认 `/api`（同域）；独立后端域名时改为完整地址 |

新增变量时，记得在 `src/vite-env.d.ts` 的 `ImportMetaEnv` 中补充类型声明。

## 开发约定

- 新页面放在 `src/pages/` 下，并在 `src/router/index.tsx` 中注册（推荐用 `lazy()` 懒加载）。
- 业务请求统一走 `src/api/request.ts` 导出的 `get` / `post`，不要在组件里直接调用 axios。
- 请求层已统一处理 401（清除 token + 提示）、错误文案映射与 2 秒内错误提示去重。有登录页时在应用入口注册跳转回调：

  ```ts
  import { setUnauthorizedHandler } from '@/api/request'

  setUnauthorizedHandler(() => navigate('/login'))
  ```

- token 读写统一走 `src/utils/storage.ts` 的 `getToken` / `setToken` / `removeToken`，不要直接操作 `localStorage`。
- 跨页面共享状态放在 `src/store/` 中，使用 Zustand 的 `create` 创建；需要持久化的 store 用 `persist` 中间件。
- 通用样式写进 `src/styles/global.css`，组件私有样式就近书写。暗色模式通过 `html[data-theme='dark']` 覆盖 CSS 变量实现，由 `ThemeSync` 同步 `useThemeStore`。
- 代码质量由 ESLint（flat config，见 `eslint.config.js`）把关，格式由 Prettier 统一；`npm run lint` 同时跑两者，CI 中也会执行。
- 单元测试用 Vitest + Testing Library，文件就近命名为 `*.test.ts(x)`；`npm run test` 运行，`npm run test:coverage` 生成覆盖率。CI 中也会执行。
- 需要查看打包体积分布时运行 `npm run analyze`，报告输出到 `dist/bundle-report.html`（已被 git 忽略）。

## 提交规范与 CI

- 提交信息必须遵循 [Conventional Commits](https://www.conventionalcommits.org/)：`type(scope): subject`，例如 `feat: add login`、`fix(api): handle 401`。
- 允许的类型：`feat` / `fix` / `perf` / `refactor` / `docs` / `style` / `test` / `build` / `ci` / `chore` / `revert`。
- 本地由 Husky + commitlint 校验提交信息（`.husky/commit-msg`），由 lint-staged + Prettier 在提交前格式化暂存文件（`.husky/pre-commit`）。规则见 `commitlint.config.js` 和 `.prettierrc.json`。
- 紧急情况下可用 `git commit --no-verify` 跳过本地校验，但服务端规则集仍会拦截不合规提交。
- `.github/workflows/ci.yml` 在 `main` 的 push 和 PR 上运行 `npm ci`、`npm run lint`、`npm run build`。在 GitHub 分支规则集中把状态检查 `build` 设为必需，即可拦截构建不通过的 PR。

## 部署提示

项目使用 `BrowserRouter`，Nginx 等静态服务器需要把 404 回退到 `index.html`：

```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

构建产物在 `dist/`，直接部署该目录即可。
