import { defineConfig } from 'vitepress'

export default defineConfig({
  title: "@cxkit",
  description: "不打断用户的前端版本更新通知库",
  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '指南', link: '/guide/quick-start' }
    ],

    sidebar: [
      {
        text: '开发指南',
        items: [
          { text: '快速开始', link: '/guide/quick-start' },
          { text: 'Core 核心库', link: '/guide/core' },
          { text: 'Vue 支持', link: '/guide/vue' },
          { text: 'React 支持', link: '/guide/react' },
          { text: 'Vanilla 原生支持', link: '/guide/vanilla' }
        ]
      }
    ],

    socialLinks: [
      { icon: 'github', link: 'https://github.com/chenx18/version-update' }
    ]
  }
})
