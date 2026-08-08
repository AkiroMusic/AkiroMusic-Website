# AkiroMusic Website
# AkiroMusic 个人网站

Personal musician website of AkiroMusic — an independent EDM producer specializing in House music.

AkiroMusic 的个人音乐人网站 —— 独立 EDM 制作人，专注于 House 音乐。

## Tech Stack
## 技术栈

- **Vue 3** (Composition API)
- **Vue 3**（Composition API）
- **Vite 8** — build tool & dev server
- **Vite 8** —— 构建工具与开发服务器
- **TypeScript**
- **TypeScript**
- **Tailwind CSS** — utility-first styling
- **Tailwind CSS** —— 工具类优先的样式方案
- **HTML5 Audio API** — music playback
- **HTML5 Audio API** —— 音乐播放

## Features
## 功能特性

- Full-screen section-based navigation with smooth scroll transitions
- 全屏分段式导航，平滑滚动过渡
- Typewriter animation on the home page
- 首页打字机动画效果
- Ambient particle system with mouse interaction
- 支持鼠标交互的环境粒子系统
- Glass morphism UI components
- 毛玻璃（Glass Morphism）UI 组件
- Hexagonal honeycomb layout for music platform links
- 六边形蜂窝布局的音乐平台链接
- Album showcase with horizontal card layout
- 横向卡片式专辑展示
- Responsive design (mobile / tablet / desktop)
- 响应式设计（手机 / 平板 / 桌面）
- Custom cursor theme
- 自定义鼠标指针主题

## Getting Started
## 快速开始

### Prerequisites
### 环境要求

- [Node.js](https://nodejs.org/) >= 18
- [Node.js](https://nodejs.org/) >= 18
- npm / yarn / pnpm
- npm / yarn / pnpm

### Installation
### 安装

```bash
git clone https://github.com/AkiroMusic/akiromusic-website.git
cd akiromusic-website
npm install
```

### Development
### 开发

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

在浏览器中打开 [http://localhost:5173](http://localhost:5173)。

### Build
### 构建

```bash
npm run build
```

Output will be in the `dist/` directory.

构建产物将输出到 `dist/` 目录。

### Preview
### 预览

```bash
npm run preview
```

## Project Structure
## 项目结构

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
## 许可证

This project is licensed under the [MIT License](LICENSE).

本项目基于 [MIT 许可证](LICENSE) 开源。
