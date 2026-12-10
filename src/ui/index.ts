/**
 * antd-mobile 按需引入入口。
 *
 * 官方包把 `./es/index.js` 与所有 `*.css` 都声明为 sideEffects，
 * 直接从 'antd-mobile' 导入会让 Rollup 无法 tree-shake 组件样式，
 * 实测把全部 653 个 `.adm-*` 类名（150KB CSS）打进产物。
 * 这里只 re-export 项目实际用到的组件，并显式引入全局样式
 * （global.css 已同时包含默认变量与 `html[data-prefers-color-scheme='dark']` 暗色变量）。
 *
 * 新增组件时在此登记；业务代码统一从 '@/ui' 导入，不要直接写 'antd-mobile'。
 */
// es/global 会引入 global.css（含默认与暗色变量），并保留官方在 iOS 上
// 注册 touchstart 监听以激活 :active 伪类的全局副作用；只引 CSS 会漏掉后者。
import 'antd-mobile/es/global'

export { default as Button } from 'antd-mobile/es/components/button'
export {
  default as ConfigProvider,
  setDefaultConfig,
} from 'antd-mobile/es/components/config-provider'
export { default as Input } from 'antd-mobile/es/components/input'
export { default as List } from 'antd-mobile/es/components/list'
export { default as NoticeBar } from 'antd-mobile/es/components/notice-bar'
export { default as Result } from 'antd-mobile/es/components/result'
export { default as Switch } from 'antd-mobile/es/components/switch'
export { default as TabBar } from 'antd-mobile/es/components/tab-bar'
export { default as Tag } from 'antd-mobile/es/components/tag'
export { default as Toast } from 'antd-mobile/es/components/toast'
