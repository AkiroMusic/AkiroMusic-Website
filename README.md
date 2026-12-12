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

- Real section links/history, active navigation, mobile menu, and skip link. One wheel flick, arrow key, or swipe turns a whole page with a 650ms eased glide — the original site's page-by-page feel. Wheel events less than 200ms apart form one burst; its momentum is absorbed after one turn, and input after a longer gap may queue the next turn. This gap heuristic keeps touchpads from overshooting. Sections taller than the viewport stay freely readable inside, page keys glide one screen to the section's edge, and reduced motion keeps native scrolling. An open mobile menu owns wheel and touch gestures, the logo and the About music panel use the same glide as every other link, and a touch that lands mid-turn holds the page instead of aborting it. Before a track is chosen Space turns one page; afterwards Space stays playback. Explicit navigation and history restoration own their positions independently. Modified clicks preserve native new-tab behavior.
- Original responsive section photographs, warm gold-edged introduction surfaces, record-style music cards, a unified translucent Coding panel, and quieter Contact/Links surfaces. Photographs dissolve into the page background at section edges over tighter bands, and a faint gold dot texture keeps darker stretches from reading as flat black. Backdrop blur is limited to the header/player, and `prefers-reduced-transparency` removes it. Printing turns the interface into a document: every section prints, chrome does not, and the theme becomes black on white. Local fonts: Inter for body copy, Playfair Display with its italic face for mottos and section introductions, Cormorant Garamond for the three same-level About reading paragraphs, one restrained Dancing Script face shared by every section heading, and a system monospace stack for coding details and section numbers.
- Per-visit entrance reveals that replay like the original slide transitions — a section no longer plays its entrance while you are still resting on its neighbour, and Home replays its hero rhythm on every return — plus a spinning flow-ring and 3D tilt on the avatar, platform-colored hover glows, restrained pointer-following light (160px), touch press feedback, one-time icon entrances, visible-playing edge motion, and copy feedback. A first-screen scroll cue names the gesture. Particles, pointer effects, the playing edge, and artwork rotation have visibility and reduced-motion guards; short CSS entrances and transitions finish on the document timeline.
- Featured releases rotate about every six seconds once the page has loaded, crossfading the cover and caption instead of cutting. Manual choice, hover, keyboard focus, leaving view, and background tabs pause rotation. Reduced motion defaults to static artwork. Rotation never starts audio.
- Gold/lavender hero particles: at most 25 on desktop, 8 on narrow/coarse-pointer devices, drawn on each animation frame while visible with DPR capped at 1.5; a resize rescales the field instead of re-rolling it. No audio request is made before a track is selected. The streaming player retains seek, volume, track changes, and loading/error feedback; volume and mute act after the analyser (so the visualiser keeps moving while muted), failures report on the corresponding card and in the player. Failed loads/media errors keep a Retry control; a rejected play keeps Play available to try again.
- The biography balances Music and Coding, retains the Trackform role, and uses an orange-red local Trackform emblem beside a bright-gold highlighted Trackform link. Music genres are Future House, Deep Progressive House, Chill House, and Organic House. The mottos are “Stillness in motion.” and “In a world of noise, I seek resonance.”
- Contact separates Email and Direct message, with independent mail links and honest copy feedback that fades in and out. Release stories expand natively in document flow.

## Content and assets

| Location | Purpose |
| --- | --- |
| `src/data/site.js` | Section IDs, releases, profile URLs, emails, and handles |
| `src/components/sections/` | English copy and section layouts |
| `src/components/common/` | Navigation, release rotation, background pictures, icons, and player |
| `src/composables/` | Scroll/history, visibility, surface motion, particles, and audio lifecycle |
| `src/styles/` | Tokens, local fonts, glass variants, and motion styles |
| `assets/` | Supplied originals (photos, covers, avatar, backgrounds, Trackform source, cursors), excluded from the public build |
| `public/img/` | Generated responsive delivery images and icons |
| `public/music/` | Original MP3s, requested after selection |
| `public/fonts/` | Local fonts, provenance, and license files |
| `public/_headers` | Cache and security headers for the host (Netlify) |
| `scripts/` | Asset generation and release preparation |
| `tests/` | Audio tests and browser navigation/player/motion regressions |
| `docs/DEVELOPMENT.md` | Architecture, validation, and hosting details |

```bash
npm run assets
npm run assets -- --backgrounds-only
npm run assets -- --brand-only
```

`assets/` is private, git-ignored local input and is absent from a fresh clone. Building and testing use the checked-in derivatives in `public/`; regenerating assets requires the corresponding originals supplied separately. The scoped commands need no downloads once those inputs are present: backgrounds-only writes the four non-Home section backgrounds at 640px/1280px (eight files) plus `favicon.ico`; brand-only writes the cropped transparent Trackform emblem. Source hashes are checked and originals retained. Full generation also renders the sharing image using pinned verified fonts. See `public/fonts/README.md` and `npm run assets -- --help`.

## Checks

```bash
npm test
npm run test:browser
```

Browser checks rebuild the release and cover navigation, exact visual landing, page-turn gliding from both directions with chaining, oversized-section reading, ordinary/valid-hash reading restoration, keyboard/audio controls, rotation/pause, reduced motion, bio/brand rendering, surface-motion lifecycle, print output, entrance timing, Home replay, tall-section page keys, Space before a track, the open menu absorbing the wheel, failed-track feedback and retry, the dark first frame, adjacent Links/Contact entrances at four sizes, artwork parallax after entrance, resize during navigation, menu focus, touch queue/cancel, and runtime playback failures. Performance checks report normal/CPU ×4 timings with a blank-page comparison and assert offscreen frame shutdown and particle resize continuity. The asset check establishes that `/_headers` ships and spot-checks one excluded avatar source; effective production headers require deployment verification. The 11-size layout matrix uses an expanded release story and visible player. Clipboard feedback uses a mock and does not overwrite the system clipboard.

Checks run in an isolated muted headless browser and temporary loopback server, closing both afterward. Edge/Chrome is detected automatically; set `BROWSER_EXECUTABLE` to select another installation. If needed, install test Chromium with `npx playwright-core install chromium`. Failure screenshots are ignored under `test-results/`. Safari/Android touch and audio policies still require real devices.

## Local release

```bash
npm run release
npm run preview:release
```

`release/site/` contains the production build for local acceptance testing. `npm run preview:release` works after a fresh clone and release build. The ignored `release/README.md` and Windows `release/Preview.cmd` are optional local helpers, retained when already present but not created by the build. Serve over HTTP because Vite module assets do not support `file://`. Release preparation never commits, publishes, or deploys.

The only deployment path is an explicitly approved push to `main`, which triggers Netlify's Git integration. Do not manually upload `release/site/`, change DNS/ESA/Netlify settings, or purge caches. The hosting target is the root of `https://akiromusic.com/`. HTTPS, compression, appropriate MIME/cache policies, and MP3 byte ranges are hosting requirements; `public/_headers` requests immutable caching for hashed assets, a week for fonts/images/music, and HTML revalidation. Shipping that file does not verify effective production headers or field Core Web Vitals. No analytics or new deployment/CI service is introduced.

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

- 真实分区链接与历史、当前导航、移动菜单及跳过入口；一次滚轮、方向键或触摸滑动即整页翻转（650ms 缓动 glide，沿用原站逐页手感）。滚轮事件间隔小于 200ms 时归为同一个 burst，翻页后的剩余动量会被吸收，较长间隔后的输入才可能排队下一页；这个间隔判定用于减少触控板过翻。超出视口的长分区内部自由阅读，在长分区里按翻页键会先平滑滑到分区边缘，reduced motion 保持原生滚动。打开的移动菜单拥有滚轮与触摸手势，logo 与 About 的 Music 面板与其他链接一样走翻页动画，翻页途中落下的触摸会按住页面并在松手后排队续翻。未选择曲目时空格翻一页，选择后空格始终是播放。主动导航和历史恢复独立定位，修饰键点击保留默认行为。
- 原版响应式照片、暖金细边主面板、唱片式作品卡、统一半透明 Coding 面板与更安静的 Contact/Links；照片在分区边缘以更收紧的渐隐带融入背景，细金点纹理让暗部不再像纯黑。实时 blur 限于导航和播放器，`prefers-reduced-transparency` 下改为接近不透明；打印时所有分区都会呈现、界面元素隐藏、主题变为白底黑字。本地字体：正文 Inter，格言与分区引言 Playfair 斜体，About 三段同层级文案统一 Cormorant Garamond，全部分区标题统一收敛花体 Dancing Script，Coding 与序号使用系统等宽字体。
- 每次到访重播的分区入场动画（沿用原站幻灯片式切换），贴着视口边缘的相邻分区不会提前播完入场，Home 每次回来都会重播主面板节奏并显示一行翻页提示；头像旋转流光环与 3D 倾斜、平台色 hover 辉光、160px 指针局部高光、触摸按压反馈、一次性图标入场、可见播放状态的边缘动效及复制反馈；粒子、指针光效、播放边缘与轮播有可见性和 reduced motion 保护，短暂的 CSS 入场与过渡按文档时间线完成。
- 作品约每六秒同步轮换；页面加载完成后才开始计时，封面与说明改为交叉过渡而不是硬切；手动选择、悬停、焦点、离屏和后台暂停，减少动态效果时静态展示，轮播不请求音频。
- 粒子桌面最多 25 个，小屏/粗指针最多 8 个，可见时逐帧绘制、DPR 上限 1.5，尺寸变化时按比例保留分布。选择歌曲后才加载原始 MP3 流式音源，保留进度、音量、切歌与错误反馈；音量与静音作用在分析节点之后（静音时圆环仍在跳动），音频失败会在对应作品卡与播放器同时显示；加载或媒体错误保留 Retry，拒播时保留 Play 以便再次尝试。
- About 平衡音乐、Coding 与 Trackform 职务，使用橘红色机构标识并以亮金色高亮 Trackform 链接。曲风统一为 Future House、Deep Progressive House、Chill House、Organic House；格言为 “Stillness in motion.” 和 “In a world of noise, I seek resonance.”。
- Contact 分离 Email / Direct message，邮件独立链接，复制提示淡入淡出并提供真实反馈；作品故事原生展开。

## 资源与验证

公共内容数据位于 `src/data/site.js`，页面布局、公共组件、动效和样式在 `src/` 对应目录。照片、封面、头像、背景、Trackform 原图与光标等原始素材统一放在不进入公开构建的 `assets/`，派生标识位于 `public/img/optimized/`，`public/_headers` 随构建发布。

```bash
npm run assets
npm run assets -- --backgrounds-only
npm run assets -- --brand-only
npm test
npm run test:browser
```

`assets/` 是私有、被 git 忽略的本地输入，fresh clone 不包含它；普通构建与测试直接使用 `public/` 中已提交的派生资源。重新生成前须另行准备对应原始素材。输入齐备后，两个限定资源命令均可离线运行：backgrounds-only 输出四个非 Home 分区的 640px/1280px 背景（共八张）及 `favicon.ico`；brand-only 输出 Trackform 透明标识，并核验原图哈希。完整命令还使用固定版本、经过验证的字体生成分享图；字体来源见 `public/fonts/README.md`。

浏览器测试覆盖视觉落点、双向 glide 与连续翻页、滚轮 burst 合并、长分区阅读、历史恢复、键盘与音频、轮播、Bio/标识、动效生命周期，以及故事展开和播放器显示下的 11 组尺寸；另有打印、Home 重播、长分区翻页键、空格、菜单、失败重试、首帧深色及边界交互回归（四种尺寸的相邻分区入场、视差、resize 中途导航、焦点、触摸排队/取消、播放中途失败与拒播）。性能组记录正常/CPU ×4 时序及空页面对照，验证离屏停止 rAF 和粒子缩放连续性。资源测试只验证 `/_headers` 文件交付并抽查一份原头像未作为图片发布；有效生产响应头要在部署后核验。模拟剪贴板不会改写系统内容，独立静音浏览器和临时服务在测试结束后关闭；失败截图位于已忽略的 `test-results/`。Safari/Android 真机触控和音频策略仍需实测。

## 交付与权利

运行 `npm run release` 更新供本地验收的 `release/site/`，再使用 `npm run preview:release` 经 HTTP 预览。整个 `release/` 被 git 忽略；现有的 `release/Preview.cmd` 和 `release/README.md` 是本地辅助文件，构建会保留但不会创建它们，fresh clone 应使用 npm 命令。构建不会提交或部署，开发说明见 `docs/DEVELOPMENT.md`。

唯一部署方式是在明确批准后将改动 push 到 `main`，触发 Netlify 的 Git 自动部署；不要手动上传、修改 DNS/ESA/Netlify 设置或清理缓存。部署目标为 `https://akiromusic.com/` 根目录；HTTPS、压缩、MIME、缓存和 MP3 Range 由托管层提供。`public/_headers` 为带 hash 的资源请求一年 immutable 缓存、字体/图片/音乐一周、HTML 每次复验，并附带基础安全响应头；配置随构建交付不代表线上响应头已验证。本地结果不能替代真实 Core Web Vitals。代码使用 MIT 许可证；音乐、图片和 Trackform 标识保留原有权利，字体附带独立 SIL Open Font License。
