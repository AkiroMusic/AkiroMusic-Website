# Development and delivery

## Runtime and content

Use Node.js `^20.19.0` or `>=22.12.0` with `npm ci`. The application uses Vue 3 SFCs, JavaScript, CSS custom properties, and Vite. Sharp and Playwright Core are development-only dependencies.

`src/data/site.js` owns section IDs, releases, profile URLs, emails, and handles. Section components own English public copy. The biography retains software engineering and the Trackform role while describing organic textures, deep atmospheres, nature, time, and resonance. Approved genre spelling is Future House, Deep Progressive House, Chill House, and Organic House. The mottos are “Stillness in motion.” and “In a world of noise, I seek resonance.” Keep public claims factual; no invented GitHub statistics or projects.

## Backgrounds and visual hierarchy

`SectionBackdrop.vue` delivers the original section photographs as lazy decorative pictures with 640px/1280px sources. Each section has an isolated stacking context and clips its own entrance offsets (`overflow: clip`). The hero has its own responsive photo and readability mask. Backdrops fade into the page background across tightened top and bottom bands and sections draw no border-top, so consecutive photographs blend instead of forming a hard seam; the body carries a faint gold dot texture so darker stretches never read as flat black. Preserve intrinsic content height and document overflow; never clip a long section to a fixed viewport.

Shared `.glass-panel` provides translucent material, restrained edge detail, and a pointer-light layer. `.glass-warm` adds a fine gold rim and static ambient edge for the introduction/music biography. `.glass-record` frames cover artwork and can show a playing edge. `.glass-quiet` keeps Links/Contact less prominent. The Coding panel shares the standard translucent surface on purpose; its identity comes from the monospace heading, not a different material. Large panels do not use animated blur; backdrop filters are limited to header and player.

Inter is the body/interface face, Playfair Display provides display text, italic mottos, and the italic section introductions, Cormorant Garamond is the single face for the three same-level About reading paragraphs, and one restrained script face — Dancing Script — styles every section heading so same-level titles stay unified (user-calibrated after Great Vibes read too ornate; About may vary fonts but corresponding elements, such as the two mottos, must match). A system monospace stack distinguishes Coding and section numbering. Reuse the local fonts rather than adding new font requests. Keep common grids, baseline rhythm, line-height, and readable contrast.

The GitHub card uses the real profile and bundled icon without an API request. Contact keeps separate email links and native handle-copy buttons. A successful copy briefly highlights the panel; failure remains honest and manually recoverable through an aria-live message.

## Page-turn gliding and history

`useScroll` updates active navigation while the document scrolls. Explicit navigation uses real fragments and focus management; legacy `#about-us`, `#register`, and `#links` remain supported. `handleSectionLink` intercepts only ordinary primary clicks; modifier and non-primary clicks keep browser defaults.

One wheel flick, ArrowUp/ArrowDown, PageUp/PageDown, or a 50px swipe turns a whole page: a 650ms rAF glide eased on the same cubic-bezier(0.25, 1, 0.5, 1) as the original site's container transition. Wheel momentum is coalesced inside a 200ms gesture window: one gesture turns the page at most once — its first event, or the first event whose section edge has come into view while the gesture scrolls natively — and the remaining momentum is absorbed; only a deliberate flick after the window queues the next turn. Every glide frame verifies the position still matches its own previous write — a scrollbar drag, touch, or find-in-page scroll takes over instantly instead of being yanked back. Sections taller than the viewport scroll natively inside; the document ends fall back to native scrolling. The landing stays the visual alignment: first kicker 20px below the fixed header via negative `scroll-margin-top` and `scroll-padding-top`. Minimum heights include the top padding minus a calibrated `--section-relief`, so the final section keeps alignment headroom. CSS scroll snapping is no longer used.

Text entry controls keep native wheel/keyboard scrolling, and `[role="slider"]` keeps its arrow keys. Reduced motion disables gliding entirely (native scrolling, instant navigation), including runtime changes. The player and global shortcuts are untouched: Space remains playback and never turns a page.

History entries retain reading coordinates, while unfinished smooth navigations retain their intended Forward destination. Restoration captures immutable coordinates and guards position writes until remaining compositor frames finish. Never replace a saved valid-hash middle position with the section start. Glide frames, timers, and listeners are canceled on cleanup and history traversal, and the previous scroll-restoration mode is restored.

The header uses `--header-height`. The player measures and publishes `--player-height`, including safe areas, and main content reserves the player height plus `--section-relief` so the final section can still align its kicker while the footer remains reachable. The mobile menu supports Escape and focus return; native links/buttons and practical 44px targets remain the default.

## Motion and music lifecycle

Each section toggles `is-revealed` through a toggle IntersectionObserver whenever it enters the view, so every page turn replays its content like the original slide transitions: up/left/right/scale/fade variants staggered 60ms apart, 560ms each, with `backwards` fill so finished elements keep their hover transforms. The hidden base lives under `prefers-reduced-motion: no-preference` only, and the animations are timestamp-driven — they complete without waiting for animation frames. `useSurfaceMotion` listens within each section, updates the 160px pointer-light coordinates through at most one pending frame, and has no idle frame loop. Small icon entrances run once through the Web Animations API without hiding readable text. Offscreen, hidden, and reduced-motion states clear pointer effects and stop section motion. The playing edge animates only while the track plays and its section is visible; the copy gleam is a short state transition.

Hover polish carried from the original site: the avatar wears a masked conic flow-ring that spins once plus a subtle 3D tilt, focus panels lift with a gold glow, platform cards glow in their own brand color, release covers zoom slightly, and header links underline on hover. Hover transforms stay disabled on coarse pointers.

Hero particles are capped at 25 desktop/8 narrow-or-coarse-pointer devices, drawing at most about 30fps with DPR capped at 1.5. Fine connections run only on desktop. Offscreen, hidden, and reduced-motion states stop the canvas. Fine-pointer hero parallax is event-driven, with at most one queued frame and displacement up to 4px.

`FeaturedReleases.vue` rotates three existing releases about every six seconds while visible. A later cover is requested and decoded before cover/title/label are committed together; request tokens reject stale results. Only one cover is mounted, with a transform-only entrance that remains visible at animation frame zero. Avoid opacity-gated Vue transition leaves, which can remain mounted when a background renderer suspends animation frames. Manual choice stops autoplay; hover, focus, hidden documents, and leaving view pause the timer. Reduced motion defaults to static artwork; manual choice remains available. Rotation never requests music or changes the playing track.

Music stays in HTMLAudioElement streaming playback. No audio element is created before track selection. Metadata preload and later buffering remain browser-managed. `loadTrack`, `play`, `toggle`, and `initAudio` resolve boolean success/failure/cancellation. Track-owned callbacks reject stale selection/metadata; metadata timeout is 30 seconds. Keep `initAudio()` synchronous in user activation before awaiting metadata. Analysis has one frame chain and stops when paused/hidden; the visualizer also respects visibility and reduced motion.

## Asset generation

```bash
npm run assets
npm run assets -- --backgrounds-only
npm run assets -- --brand-only
npm run assets -- --proxy http://127.0.0.1:7897
npm run assets -- --help
```

Photo/artwork originals remain under `public/img/`. The supplied Trackform original is `assets/brand/trackform.png`, outside the deployed public directory. `optimize-brand.mjs` extracts the upper emblem, preserves alpha, creates an orange-red derivative (user-calibrated), and verifies the source hash. Cropping is materialized before trimming/resizing because Sharp can reorder operations within a pipeline. The delivered emblem is 160×119; the biography displays it at 32px wide and 0.55 opacity, and the Trackform link is highlighted in bright gold. Browser delivery uses local WOFF2 (Inter, Playfair Display normal/italic, Cormorant Garamond, Dancing Script) with `font-display: swap`; the added faces are SIL OFL latin subsets recorded in `public/fonts/README.md`.

The two scoped flags are mutually exclusive and require no network: backgrounds-only regenerates eight section backgrounds; brand-only generates the emblem. Default generation includes both plus existing covers, avatar, icons, and sharing image. Derivatives omit embedded image metadata and originals are checked for mutation.

Match `sizes` and actual widths in `srcset`. `akiro-320.webp` is physically 300px because enlargement is disabled, so use `300w`. Content images reserve dimensions; decorative absolute backgrounds do not shift layout. The browser chooses one background size per section and loads it lazily.

OG rendering uses pinned, SHA-256-verified official TTFs in a fresh temporary directory, or `--render-font-dir` for verified offline fonts. Browser delivery uses local WOFF2 with `font-display: swap`; no page request goes to Google Fonts. Provenance/licenses are in `public/fonts/README.md`. No project image/font is uploaded externally. Trackform, artwork, and music retain their original rights.

## Verification

```bash
npm test
npm run test:browser
```

The browser runner rebuilds `release/site/`, launches an isolated muted Edge/Chrome/Chromium on a temporary loopback server, and closes both afterward. Set `BROWSER_EXECUTABLE`/`CHROME_PATH` to select another browser; if needed install test Chromium with `npx playwright-core install chromium`. Failure screenshots have unique ignored paths under `test-results/`.

The suite covers modifier links, rapid Back/Forward, ordinary and valid-hash middle-position restoration, legacy links, visual kicker alignment, bidirectional page-turn gliding with chaining, rapid wheel bursts turning exactly one page, oversized-section reading, player sliders while gestures continue, runtime reduced motion, native keyboard/audio controls, and global Space without page movement. It also checks per-visit entrance reveals completing without animation frames, cover rotation/pause and first-frame visibility, local background decoding, biography/genre/motto/brand content, pointer cleanup/no idle frames, visible-playing edge lifecycle, and mocked clipboard success/failure without touching system contents.

The 11-size layout matrix is 320×568, 390×844, 480×800, 481×800, 768×1024, 769×1024, 844×390, 1024×768, 1280×720, 1440×900, and 1920×1080 with an expanded story and visible player. Inspect rendered screenshots alongside assertions. Design review keeps five purposeful repeated-text advisories: Music navigation/action, name/biography identity, the user-approved resonance theme, and the featured title/label repeated in the catalogue. Equal final cards and artwork hover remain deliberate choices.

Unit tests simulate media APIs to check errors, cancellation, replacement, timeout, visibility, and cleanup. Safari/Android touch, audio interruption/autoplay policy, codecs, and audible output require real devices. Local tests and bundle sizes do not establish deployed LCP/INP/CLS.

## Release and hosting

```bash
npm run release
npm run preview:release
```

Release preparation builds `dist/` and replaces only `release/site/` bearing this project's generation marker. It preserves the guide/preview helper and never commits, uploads, or deploys. Windows users can run `release/Preview.cmd`; module assets require HTTP. Publish only the site contents after deployment approval.

Hosting must provide HTTPS, proper MIME types, Brotli/gzip, immutable caching for hashed assets, HTML revalidation, bounded/versioned caching for fixed filenames, and MP3 byte ranges (`206`/`Content-Range`). These are requirements, not verified live-domain settings.

---

# 开发与交付说明

## 内容与视觉

需要 Node.js `^20.19.0` 或 `>=22.12.0`，使用 `npm ci`。技术栈为 Vue 3、JavaScript、CSS 和 Vite；Sharp、Playwright Core 仅用于开发。

公共数据位于 `src/data/site.js`，对外文案保持英文。Bio 保留软件工程与 Trackform 职务，融合自然、情绪、时间、渐进运动和 resonance；曲风统一为 Future House、Deep Progressive House、Chill House、Organic House。两句格言为 “Stillness in motion.” 和 “In a world of noise, I seek resonance.”，不编造统计或项目经历。

原版照片以响应式、延迟加载的装饰层呈现，照片在分区上下边缘以收紧的渐隐带融入页面背景，分区不绘制顶部边框、并剪辑自身入场位移，相邻照片自然融合、不再生硬衔接；正文背景带细金点纹理，暗部不再像纯黑。共享材质分为暖金细边、唱片式作品框和安静 Contact/Links；Coding 面板刻意使用与整体一致的半透明表面，以等宽字体作为区分。大面板不运行动态 blur。本地字体层级：正文 Inter，两句格言与分区引言统一 Playfair 斜体，About 三段同层级文案统一 Cormorant Garamond，全部分区标题统一收敛花体 Dancing Script（用户校准：Great Vibes 过于张扬已更换；About 页面字体可多样但对应元素必须同款），Coding 与序号使用系统等宽字体，保持网格、基线与行高一致。

## 整页滑动、历史与动效

一次滚轮、方向键或 50px 滑动即整页翻页：650ms rAF glide，缓动与原站容器过渡一致（cubic-bezier(0.25, 1, 0.5, 1)）。滚轮动量在 200ms 手势窗口内合并：一次手势至多翻一页——首个事件，或手势原生滚动中分区边缘进入视口的第一个事件——其余动量被吸收，窗口之后的再次拨动才排队续页。每帧校验当前位置仍是自己上一帧写入，否则视为读者接管（滚动条拖拽、触摸、页内查找）立即让位。超出视口的长分区内部保持原生自由滚动，文档两端回落原生滚动。落点保持视觉对齐：首行文字在导航下方 20px（负 `scroll-margin-top` 加 `scroll-padding-top`）；分区最小高度包含顶部留白并减去校准的 `--section-relief`，保证末尾分区仍有对齐余量。不再使用 CSS scroll snap。

文本输入控件保留原生滚轮/键盘滚动，滑杆保留方向键；reduced motion 完全关闭翻页（原生滚动、导航即时），运行时切换同样生效。播放器与全局快捷键不受影响，Space 始终是播放、不翻页。历史恢复使用不变坐标并暂时阻止旧 compositor 帧回写；已完成导航保留后续阅读位置，未完成导航保留 Forward 目标，不能把带 hash 的中段位置强制改成章节顶部。glide 帧、计时器和监听在清理与历史遍历时取消。

每个分区通过 toggle IntersectionObserver 在进入视口时切换 `is-revealed`，每次翻页重播入场：up/left/right/scale/fade 变体以 60ms 阶梯、各 560ms 呈现，backwards 填充让完成的元素保留 hover 变换；隐藏基态仅存在于 no-preference 媒体内，动画按文档时间线完成、不依赖动画帧推进。`useSurfaceMotion` 在分区内处理 160px 指针光效，最多排队一帧，没有空闲循环；图标只入场一次。离屏、后台和减少动态效果时清理。播放边缘仅在可见且播放时运动，复制成功使用短暂反馈。原站的 hover 细节同步移植：头像遮罩锥形流光环旋转一圈并带 3D 倾斜，焦点面板上浮加金辉光，平台卡按平台色发光，封面轻微缩放，导航链接悬停下划线；粗指针设备禁用 hover 位移。粒子维持 25/8 数量、约 30fps 绘制和 DPR 1.5 上限；首页视差事件驱动、最多偏移 4px。

作品轮播先解码下一张，再同步封面、标题和厂牌，拒绝过期请求；始终只挂载一张图片，以首帧可见的 transform 入场替代依赖透明度的残留过渡。悬停、焦点、后台、离屏时暂停，手动选图后停止自动轮播；reduced motion 默认静态。轮播不请求音频。

音频保持按需 HTML Audio 流式播放、metadata preload、30 秒超时和并发隔离；用户操作同步阶段调用 `initAudio()`，不解码完整 MP3。分析与频谱遵守暂停、可见性和 reduced motion。正文预留 `--player-height` 加 `--section-relief` 的底部空间，让最后一个分区仍能对齐、页脚不被播放器遮挡。

## 素材与验证

`npm run assets -- --backgrounds-only` 本地生成八张背景；`--brand-only` 生成 Trackform 标识，二者互斥且不下载字体。完整命令还生成已有图片与分享图。Trackform 原图保存在非公开的 `assets/brand/trackform.png`；先完成裁切再 trim/缩放，保留 alpha、输出 160×119 橘红色标识，在页面以 32px 宽、0.55 透明度显示，Trackform 链接以亮金色高亮，并核验源文件哈希。浏览器字体为本地 WOFF2（Inter、Playfair 正体/斜体、Cormorant Garamond、Dancing Script 花体），来源与许可证见 `public/fonts/README.md`。所有原始素材保留，派生图移除元数据。

头像名为 `akiro-320.webp` 但实际 300px，必须使用 `300w`。字体本地托管，分享图渲染采用固定版本、SHA-256 验证的官方 TTF；代理为 `http://127.0.0.1:7897`，来源见 `public/fonts/README.md`。音乐、图片和 Trackform 标识保留原有权利。

`npm test` 检查模拟媒体状态机；`npm run test:browser` 构建 release，用临时本地服务和独立静音浏览器检查整页 glide 双向落点与连续翻页、滚轮脉冲恰好翻一页、长分区自由阅读、快速及中段历史恢复、控件、全局 Space、轮播首帧、每访入场完成、文案/标识、动效生命周期和英文部分列出的 11 组尺寸。剪贴板使用模拟，不改写系统内容；失败截图在已忽略的 `test-results/`。自动断言配合实际截图，五项有明确用途的文本重复提示保留。

Safari/Android 真机触控、音频策略及实际声音仍需实测；本地构建不能替代线上 Core Web Vitals。

## 交付与托管

`npm run release` 更新带项目标识的 `release/site/`，可用 `release/Preview.cmd` 经 HTTP 预览；构建不会提交、上传或部署。获得发布批准后仅发布站点内部文件。托管层需配置 HTTPS、MIME、压缩、缓存与 MP3 Range；本地说明不代表已经验证线上配置。
