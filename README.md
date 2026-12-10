# AkiroMusic Website

AkiroMusic’s personal website for software engineering, electronic music, and contact information. Built with Vue 3, JavaScript, CSS, and Vite 8.

## Requirements

- Node.js `^20.19.0` or `>=22.12.0`.
- npm; use `npm ci` for an installation matching the lockfile.

```bash
npm ci
npm run dev
npm run build
npm run preview
```

Use the URL printed by Vite. The production build is written to `dist/`.

## Website behavior

- Real section links/history, active navigation, mobile menu, and skip link. One wheel flick, arrow key, or swipe turns a whole page with a 650ms eased glide — the original site's page-by-page feel. Wheel momentum is coalesced inside a 200ms gesture window, so one gesture never overshoots; a deliberate further flick chains the next turn. Sections taller than the viewport stay freely readable inside; a page turn engages once their edge comes into view, and reduced motion keeps native scrolling. Explicit navigation and history restoration own their positions independently. Modified clicks preserve native new-tab behavior.
- Original responsive section photographs, warm gold-edged introduction surfaces, record-style music cards, a unified translucent Coding panel, and quieter Contact/Links surfaces. Photographs dissolve into the page background at section edges over tighter bands, and a faint gold dot texture keeps darker stretches from reading as flat black. Backdrop blur is limited to the header/player. Local fonts: Inter for body copy, Playfair Display with its italic face for mottos and section introductions, Cormorant Garamond for the three same-level About reading paragraphs, one restrained Dancing Script face shared by every section heading, and a system monospace stack for coding details and section numbers.
- Per-visit entrance reveals that replay like the original slide transitions, a spinning flow-ring and 3D tilt on the avatar, platform-colored hover glows, restrained pointer-following light (160px), one-time icon entrances, visible-playing edge motion, and copy feedback. Motion stops offscreen, in background tabs, and under reduced motion. Entrance animations complete on the document timeline without needing animation frames.
- Featured releases rotate about every six seconds without starting audio. Manual choice, hover, keyboard focus, leaving view, and background tabs pause rotation. Reduced motion defaults to static artwork. Cover/title/label change together after image decoding.
- Gold/lavender hero particles: at most 25 on desktop, 8 on narrow/coarse-pointer devices, drawing up to 30fps with DPR capped at 1.5. No audio request is made before a track is selected. The streaming player retains seek, volume, track changes, and loading/error feedback.
- The biography balances Music and Coding, retains the Trackform role, and uses an orange-red local Trackform emblem beside a bright-gold highlighted Trackform link. Music genres are Future House, Deep Progressive House, Chill House, and Organic House. The mottos are “Stillness in motion.” and “In a world of noise, I seek resonance.”
- Contact separates Email and Direct message, with independent mail links and honest copy feedback. Release stories expand natively in document flow.

## Content and assets

| Location | Purpose |
| --- | --- |
| `src/data/site.js` | Section IDs, releases, profile URLs, emails, and handles |
| `src/components/sections/` | English copy and section layouts |
| `src/components/common/` | Navigation, release rotation, background pictures, icons, and player |
| `src/composables/` | Scroll/history, visibility, surface motion, particles, and audio lifecycle |
| `src/styles/` | Tokens, local fonts, glass variants, and motion styles |
| `assets/brand/trackform.png` | Supplied Trackform source, excluded from the public build |
| `public/img/` | Original photos/artwork and generated delivery images |
| `public/music/` | Original MP3s, requested after selection |
| `public/fonts/` | Local fonts, provenance, and licenses |
| `scripts/` | Asset generation and release preparation |
| `tests/` | Audio tests and browser navigation/player/motion regressions |
| `docs/DEVELOPMENT.md` | Architecture, validation, and hosting details |

```bash
npm run assets
npm run assets -- --backgrounds-only
npm run assets -- --brand-only
```

The scoped commands need no downloads: backgrounds-only regenerates the eight section backgrounds; brand-only generates the cropped, transparent Trackform emblem from the bundled source. Source hashes are checked and originals retained. Full generation also renders the sharing image using pinned verified fonts. See `public/fonts/README.md` and `npm run assets -- --help`.

## Checks

```bash
npm test
npm run test:browser
```

Browser checks rebuild the release and cover navigation, exact visual landing, page-turn gliding from both directions with chaining, oversized-section reading, ordinary/valid-hash reading restoration, keyboard/audio controls, rotation/pause, reduced motion, bio/brand rendering, and surface-motion lifecycle. The 11-size layout matrix uses an expanded release story and visible player. Clipboard feedback uses a mock and does not overwrite the system clipboard.

Checks run in an isolated muted headless browser and temporary loopback server, closing both afterward. Edge/Chrome is detected automatically; set `BROWSER_EXECUTABLE` to select another installation. If needed, install test Chromium with `npx playwright-core install chromium`. Failure screenshots are ignored under `test-results/`. Safari/Android touch and audio policies still require real devices.

## Local release

```bash
npm run release
npm run preview:release
```

`release/site/` contains the production site. On Windows, double-click `release/Preview.cmd`; the guide is `release/README.md`. Serve over HTTP because the Vite module bundle does not support `file://`. Release preparation never commits, publishes, or deploys.

The hosting target is the root of `https://akiromusic.com/`. HTTPS, compression, appropriate MIME/cache policies, and MP3 byte ranges are hosting requirements. Local tests do not establish field Core Web Vitals. No analytics or deployment/CI service is introduced.

## License

Application code uses the [MIT License](LICENSE). Artwork, music, and the Trackform mark retain their original rights; the code license grants no asset redistribution rights. Fonts include their own SIL Open Font Licenses.

---

# AkiroMusic 个人网站

展示 AkiroMusic 的软件工程、电子音乐与联系方式，使用 Vue 3、JavaScript、CSS 和 Vite 8。

## 环境与运行

需要 Node.js `^20.19.0` 或 `>=22.12.0`；使用 `npm ci` 安装锁定依赖。

```bash
npm ci
npm run dev
npm run build
npm run preview
```

地址以 Vite 输出为准，生产产物位于 `dist/`。

## 网站行为

- 真实分区链接与历史、当前导航、移动菜单及跳过入口；一次滚轮、方向键或触摸滑动即整页翻转（650ms 缓动 glide，沿用原站逐页手感）。滚轮动量在 200ms 手势窗口内合并，一次手势恰好翻一页、不会过翻，窗口后的再次拨动才续翻下一页；超出视口的长分区内部自由阅读，动量滚到分区边缘时翻页一次生效，reduced motion 保持原生滚动。主动导航和历史恢复独立定位，修饰键点击保留默认行为。
- 原版响应式照片、暖金细边主面板、唱片式作品卡、统一半透明 Coding 面板与更安静的 Contact/Links；照片在分区边缘以更收紧的渐隐带融入背景，细金点纹理让暗部不再像纯黑。实时 blur 限于导航和播放器。本地字体：正文 Inter，格言与分区引言 Playfair 斜体，About 三段同层级文案统一 Cormorant Garamond，全部分区标题统一收敛花体 Dancing Script，Coding 与序号使用系统等宽字体。
- 每次到访重播的分区入场动画（沿用原站幻灯片式切换）、头像旋转流光环与 3D 倾斜、平台色 hover 辉光、160px 指针局部高光、一次性图标入场、可见播放状态的边缘动效及复制反馈；离屏、后台和 reduced motion 时停止，入场动画按时间线完成、不依赖动画帧推进。
- 作品约每六秒同步轮换封面、标题和厂牌；手动选择、悬停、焦点、离屏和后台暂停，减少动态效果时静态展示，轮播不请求音频。
- 粒子桌面最多 25 个，小屏/粗指针最多 8 个，绘制上限约 30fps、DPR 上限 1.5。选择歌曲后才加载原始 MP3 流式音源，保留进度、音量、切歌与错误反馈。
- About 平衡音乐、Coding 与 Trackform 职务，使用橘红色机构标识并以亮金色高亮 Trackform 链接。曲风统一为 Future House、Deep Progressive House、Chill House、Organic House；格言为 “Stillness in motion.” 和 “In a world of noise, I seek resonance.”。
- Contact 分离 Email / Direct message，邮件独立链接，复制提供真实反馈；作品故事原生展开。

## 资源与验证

公共内容数据位于 `src/data/site.js`，页面布局、公共组件、动效和样式在 `src/` 对应目录。Trackform 原图保存在不进入公开构建的 `assets/brand/trackform.png`，派生标识位于 `public/img/optimized/`。

```bash
npm run assets
npm run assets -- --backgrounds-only
npm run assets -- --brand-only
npm test
npm run test:browser
```

两个限定资源命令均可离线运行，分别生成分区背景和 Trackform 透明标识，并核验原图哈希。完整资源命令还使用固定版本、经过验证的字体生成分享图；字体来源见 `public/fonts/README.md`。

浏览器测试覆盖视觉落点、双向整页 glide 与连续翻页、滚轮脉冲恰好翻一页、长分区自由阅读、带 hash 的阅读位置恢复、键盘与音频、轮播、Bio/标识、动效生命周期，以及故事展开、播放器显示状态下的 11 组尺寸。模拟剪贴板不会改写系统内容。测试结束后关闭独立静音浏览器和临时服务，失败截图保存在已忽略的 `test-results/`；Safari/Android 真机触控和音频策略仍需实测。

## 交付与权利

运行 `npm run release` 更新 `release/site/`，再使用 `npm run preview:release` 或 `release/Preview.cmd` 通过 HTTP 预览。构建不会提交或部署。开发说明见 `docs/DEVELOPMENT.md`，测试指南见 `release/README.md`。

部署目标为 `https://akiromusic.com/` 根目录；HTTPS、压缩、MIME、缓存和 MP3 Range 由托管层配置，本地结果不能替代真实 Core Web Vitals。代码使用 MIT 许可证；音乐、图片和 Trackform 标识保留原有权利，字体附带独立 SIL Open Font License。
