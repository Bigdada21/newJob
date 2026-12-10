// 设计稿宽度 375px：src 中按设计稿 px 书写，构建时自动转为 rem。
// html 的 font-size 由 min(10vw, 50px) 控制，最大内容宽度 500px。
module.exports = {
  plugins: {
    'postcss-pxtorem': {
      rootValue: 37.5,
      unitPrecision: 5,
      propList: ['*'],
      // html 规则不转换：根字号 min(10vw, 50px) 若转成 rem 会自我引用。
      // 库内部用 indexOf 做子串匹配，故用正则精确匹配，避免误伤含 "html" 的类名。
      selectorBlackList: ['.no-rem', /^html$/],
      replace: true,
      mediaQuery: false,
      minPixelValue: 2,
      exclude: /node_modules/i,
    },
  },
}
