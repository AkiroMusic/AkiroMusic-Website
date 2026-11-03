# AkiroMusic Website

Personal musician website of AkiroMusic — an independent EDM producer specializing in House music.

## Tech Stack

- **Vue 3** (Composition API)
- **Vite 8** — build tool & dev server
- **TypeScript**
- **Tailwind CSS** — utility-first styling
- **HTML5 Audio API** — music playback

## Features

- Full-screen section-based navigation with smooth scroll transitions
- Typewriter animation on the home page
- Ambient particle system with mouse interaction
- Glass morphism UI components
- Hexagonal honeycomb layout for music platform links
- Album showcase with horizontal card layout
- Responsive design (mobile / tablet / desktop)
- Custom cursor theme

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) >= 18
- npm / yarn / pnpm

### Installation

```bash
git clone https://github.com/AkiroMusic/AkiroMusic-Website.git
cd AkiroMusic-Website
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build

```bash
npm run build
```

Output will be in the `dist/` directory.

### Preview

```bash
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── common/          # Shared components (Header, Sidebar, Loader, Icon)
│   └── sections/        # Page sections (Home, About, Album, Links, Contact)
├── composables/         # Vue composables (scroll, viewport, particles)
├── styles/
│   ├── global.css       # Global styles & resets
│   ├── variables.css    # CSS custom properties (colors, fonts, spacing)
│   └── animations.css   # Keyframe animations
├── App.vue              # Root component
└── main.js              # Entry point
```

## License

This project is licensed under the [MIT License](LICENSE).

---

# AkiroMusic 个人网站

AkiroMusic 的个人音乐人网站 —— 独立 EDM 制作人，专注于 House 音乐。

## 技术栈

- **Vue 3**（Composition API）
- **Vite 8** —— 构建工具与开发服务器
- **TypeScript**
- **Tailwind CSS** —— 工具类优先的样式方案
- **HTML5 Audio API** —— 音乐播放

## 功能特性

- 全屏分段式导航，平滑滚动过渡
- 首页打字机动画效果
- 支持鼠标交互的环境粒子系统
- 毛玻璃（Glass Morphism）UI 组件
- 六边形蜂窝布局的音乐平台链接
- 横向卡片式专辑展示
- 响应式设计（手机 / 平板 / 桌面）
- 自定义鼠标指针主题

## 快速开始

### 环境要求

- [Node.js](https://nodejs.org/) >= 18
- npm / yarn / pnpm

### 安装

```bash
git clone https://github.com/AkiroMusic/AkiroMusic-Website.git
cd AkiroMusic-Website
npm install
```

### 开发

```bash
npm run dev
```

在浏览器中打开 [http://localhost:5173](http://localhost:5173)。

### 构建

```bash
npm run build
```

构建产物将输出到 `dist/` 目录。

### 预览

```bash
npm run preview
```

## 项目结构

```
src/
├── components/
│   ├── common/          # 共享组件（Header、Sidebar、Loader、Icon）
│   └── sections/        # 页面区块（Home、About、Album、Links、Contact）
├── composables/         # Vue 组合式函数（scroll、viewport、particles）
├── styles/
│   ├── global.css       # 全局样式与重置
│   ├── variables.css    # CSS 自定义属性（颜色、字体、间距）
│   └── animations.css   # 关键帧动画
├── App.vue              # 根组件
└── main.js              # 入口文件
```

## 许可证

本项目基于 [MIT 许可证](LICENSE) 开源。
