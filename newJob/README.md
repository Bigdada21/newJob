# newJob

基于 React + TypeScript + Vite + Ant Design Mobile 的移动端前端项目框架。

## 快速开始

```bash
npm install
npm run dev        # 本地开发，默认 http://localhost:5173
npm run build      # 类型检查 + 生产构建，输出到 dist/
npm run preview    # 本地预览构建产物
```

## 技术栈

- React 19 + TypeScript（strict）
- Vite 7 + @vitejs/plugin-react
- antd-mobile 5（中文语言包）+ antd-mobile-icons
- React Router 7（createBrowserRouter + 路由懒加载）
- Zustand（状态管理）、Axios（请求封装）
- postcss-pxtorem（移动端 rem 适配）

## 目录结构

```
src/
├── api/          # Axios 实例与请求封装
├── layouts/      # 布局组件（底部 TabBar）
├── pages/        # 页面（home / discover / mine）
├── router/       # 路由配置
├── store/        # Zustand store
├── styles/       # 全局样式
├── types/        # 类型声明
├── utils/        # 工具函数
├── App.tsx
└── main.tsx
```

## 移动端适配说明

- `index.html` 设置了 `viewport-fit=cover`，页面支持刘海屏/安全区。
- 按 **375px 宽设计稿** 直接写 `px`；PostCSS 在构建时把 `px` 转为 `rem`（`rootValue: 37.5`），第三方组件（node_modules）不转换。
- `html` 根字号使用 `clamp(37.5px, 10vw, 50px)`：小屏等比缩放，大屏内容最大宽度 500px 居中显示。
- 底部 TabBar 使用 `env(safe-area-inset-bottom)` 避开 iPhone 底部横条。
- 单个元素不想被转换时，加 `.no-rem` 类名。

## 环境变量

- `.env.development`：`VITE_API_BASE_URL=/api`
- `.env.production`：`VITE_API_BASE_URL=https://api.example.com`（按实际后端地址修改）

## 部署提示

使用 `BrowserRouter` 时，Nginx 等静态服务器需要把 404 回退到 `index.html`：

```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```
