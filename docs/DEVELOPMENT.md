# Development and delivery

## Runtime and content

Use Node.js `^20.19.0` or `>=22.12.0` with `npm ci`. The application uses Vue 3 SFCs, JavaScript, CSS custom properties, and Vite. Sharp and Playwright Core are development-only dependencies.

`src/data/site.js` owns section IDs, releases, profile URLs, emails, and handles. Section components own English public copy. The biography retains software engineering and the Trackform role while describing organic textures, deep atmospheres, nature, time, and resonance. Approved genre spelling is Future House, Deep Progressive House, Chill House, and Organic House. The mottos are “Stillness in motion.” and “In a world of noise, I seek resonance.” Keep public claims factual; no invented GitHub statistics or projects.

## Backgrounds and visual hierarchy

`SectionBackdrop.vue` delivers the original section photographs as lazy decorative pictures with 640px/1280px sources. Each section has an isolated stacking context and clips its own entrance offsets (`overflow: clip`). The hero has its own responsive photo and readability mask. Backdrops fade into the page background across tightened top and bottom bands and the two-tone tint sits in `::before` with an `@supports` upgrade to `color-mix`, so consecutive photographs blend instead of forming a hard seam; the body carries a faint gold dot texture so darker stretches never read as flat black. Preserve intrinsic content height and document overflow; never clip a long section to a fixed viewport. `@media print` turns the interface into a document: every section prints as arrived (entrance opacity neutralised), the theme becomes black on white, and header, sidebar, player, particles, backdrops, cue, and toasts are removed. `prefers-reduced-transparency: reduce` swaps the header and player blur for a near-opaque surface.

Shared `.glass-panel` provides translucent material, restrained edge detail, and a pointer-light layer. `.glass-warm` adds a fine gold rim and static ambient edge for the introduction/music biography. `.glass-record` frames cover artwork and can show a playing edge. `.glass-quiet` keeps Links/Contact less prominent. The Coding panel shares the standard translucent surface on purpose; its identity comes from the monospace heading, not a different material. Large panels do not use animated blur; backdrop filters are limited to header and player.

Inter is the body/interface face, Playfair Display provides display text, italic mottos, and the italic section introductions, Cormorant Garamond is the single face for the three same-level About reading paragraphs, and one restrained script face — Dancing Script — styles every section heading so same-level titles stay unified (user-calibrated after Great Vibes read too ornate; About may vary fonts but corresponding elements, such as the two mottos, must match). A system monospace stack distinguishes Coding and section numbering. Reuse the local fonts rather than adding new font requests. Keep common grids, baseline rhythm, line-height, and readable contrast.

The GitHub card uses the real profile and bundled icon without an API request. Contact keeps separate email links and native handle-copy buttons. A successful copy briefly highlights the panel; failure remains honest and manually recoverable through an aria-live message.

## Page-turn gliding and history

`useScroll` updates active navigation while the document scrolls. Explicit navigation uses real fragments and focus management; legacy `#about-us`, `#register`, and `#links` remain supported. `handleSectionLink` intercepts only ordinary primary clicks; modifier and non-primary clicks keep browser defaults.

One wheel flick, ArrowUp/ArrowDown, PageUp/PageDown, or a 50px swipe turns a whole page: a 650ms rAF glide eased on the same cubic-bezier(0.25, 1, 0.5, 1) as the original site's container transition. Wheel events separated by less than 200ms form one burst: it turns at most once — on its first event, or when a native-reading gesture reaches the section edge — and remaining momentum is absorbed. Input after a longer gap may queue another turn; this is an event-gap heuristic, not a measurement of physical gestures. Every glide frame verifies the position still matches its own previous write — a scrollbar drag, touch, or find-in-page scroll takes over instantly instead of being yanked back. Sections taller than the viewport scroll natively inside; the document ends fall back to native scrolling. The landing stays the visual alignment: first kicker 20px below the fixed header via negative `scroll-margin-top` and `scroll-padding-top`. Minimum heights include the top padding minus a calibrated `--section-relief`, so the final section keeps alignment headroom. CSS scroll snapping is no longer used.

Text entry controls keep native wheel/keyboard scrolling, and `[role="slider"]` keeps its arrow keys — as does anything inside the open mobile menu, which owns wheel and touch gestures and never turns the page behind it. Inside a section taller than the viewport, the page keys glide one viewport toward that section's edge (stopping where a turn becomes possible) instead of letting the browser jump to a spot between sections. The logo and About's music panel navigate through the same glide as every other section link; the skip link stays an instant, focus-moving jump. A touch that lands mid-turn holds the page and queues the next turn on release. Reduced motion disables gliding for subsequent input and makes explicit navigation instant; preference changes are read for each input. With no track selected, Space turns one page; once a track is chosen, Space remains playback and never turns a page.

History entries retain reading coordinates within the current document; a full reload starts from its URL fragment because the in-memory entry map does not survive reload. Unfinished smooth navigations retain their intended Forward destination, and section navigation retargets that destination after a viewport resize. Restoration captures immutable coordinates and guards position writes until remaining compositor frames finish. Never replace a saved valid-hash middle position with the section start. Glide frames, timers, and listeners are canceled on cleanup and history traversal, and the previous scroll-restoration mode is restored.

The header uses `--header-height`. The player measures and publishes `--player-height`, including safe areas, and main content reserves the player height plus `--section-relief` so the final section can still align its kicker while the footer remains reachable. The mobile menu supports Escape and focus return; native links/buttons and practical 44px targets remain the default.

## Motion and music lifecycle

Each section toggles `is-revealed` through an IntersectionObserver watching the middle half of the viewport (25% of viewport height inset above and below, rebuilt on resize), so shorter neighbours visible at an edge do not start their entrance before a visit. Every page turn replays the content: up/left/right/scale/fade variants staggered 60ms apart, 560ms each; the Home hero panel uses 650ms. The `backwards` fill lets finished elements retain hover transforms. The hidden base lives under `prefers-reduced-motion: no-preference` only, and CSS entrances complete on the document timeline. Home's hero, featured artwork, caption, and rotation controls share a staggered entrance on each visit; the decorative `Scroll or swipe` cue animates only while Home is active and is excluded from print. `useSurfaceMotion` updates the 160px pointer light through at most one pending frame with no idle loop and clears effects offscreen, hidden, or under reduced motion. Small icon entrances use the Web Animations API without hiding readable text. Playing-edge motion is visibility-guarded; copy feedback is a short transition.

Hover polish carried from the original site: the avatar wears a masked conic flow-ring that spins once plus a subtle 3D tilt, focus panels lift with a gold glow, platform cards glow in their own brand color, release covers zoom slightly, and header links underline on hover. Hover transforms stay disabled on coarse pointers.

Hero particles are capped at 25 desktop/8 narrow-or-coarse-pointer devices, drawn on each animation frame while visible with DPR capped at 1.5; a resize rescales the field instead of re-rolling it. Fine connections run only on desktop. Offscreen, hidden, and reduced-motion states stop the canvas. Fine-pointer hero parallax is event-driven, with at most one queued frame and displacement up to 12px.

`FeaturedReleases.vue` rotates three existing releases about every six seconds once the page has finished loading — swapping the cover mid-load restarts its download and pushes the largest paint back by seconds. A later cover is requested and decoded before the index changes, and cover and caption then crossfade instead of cutting; the caption's total derives from the release list. Request tokens reject stale results. Manual choice stops autoplay; hover, focus, hidden documents, and leaving view pause the timer. Reduced motion defaults to static artwork; manual choice remains available. Rotation never requests music or changes the playing track.

Music stays in HTMLAudioElement streaming playback. No audio element is created before track selection. Metadata preload and later buffering remain browser-managed. `loadTrack`, `play`, `toggle`, and `initAudio` resolve boolean success/failure/cancellation. Volume and mute drive the output gain node downstream of the analyser: the visualiser keeps reading the true signal while muted, one shared memory serves the player button and the M key, and the slider still works where the element volume is read-only. `currentTime` refreshes at a tenth of a second rather than every animation frame. Failures use visitor-facing wording and appear both on the corresponding release card and in the player, including errors raised after playback starts. A failed load/media error retains the track and a Retry control; a rejected play retains the active track and Play remains available. Track-owned callbacks reject stale selection/metadata; metadata timeout is 30 seconds. Keep `initAudio()` synchronous in user activation before awaiting metadata. Analysis has one frame chain and stops when paused/hidden; the visualizer also respects visibility and reduced motion. The player slides in and out, and the copy toast fades instead of appearing instantly.

## Asset generation

```bash
npm run assets
npm run assets -- --backgrounds-only
npm run assets -- --brand-only
npm run assets -- --proxy http://127.0.0.1:7897
npm run assets -- --help
```

Photo, artwork, avatar, and background originals live under the git-ignored `assets/` directory (`assets/img/...`) together with `assets/brand/trackform.png` and `assets/fonts/cursors/` — outside the deployed public directory, so the repository and the published site carry derivatives only. `optimize-brand.mjs` extracts the upper emblem, preserves alpha, creates an orange-red derivative (user-calibrated), and verifies the source hash. Cropping is materialized before trimming/resizing because Sharp can reorder operations within a pipeline. The delivered emblem is 160×119; the biography displays it at 32px wide and 0.55 opacity, and the Trackform link is highlighted in bright gold. Browser delivery uses local WOFF2 (Inter, Playfair Display normal/italic, Cormorant Garamond, Dancing Script) with `font-display: swap`; the added faces are SIL OFL latin subsets recorded in `public/fonts/README.md`, and their licence files ship beside them.

The two scoped flags are mutually exclusive and require no network once the local originals are present: backgrounds-only writes the four non-Home section backgrounds at 640px/1280px (eight files) plus `favicon.ico`; brand-only writes the emblem. They do not regenerate Home or the PNG icons. Because `assets/` is git-ignored and absent from a fresh clone, obtain the required originals separately before regeneration; ordinary builds and tests use the checked-in derivatives without these inputs. Default generation includes both scopes plus existing covers, avatar, icons, a JPEG sharing image (`og-image.jpg`), and the PNG-in-ICO favicon. Derivatives omit embedded image metadata and registered originals are checked for mutation.

Match `sizes` and actual widths in `srcset`. `akiro-320.webp` is physically 300px because enlargement is disabled, so use `300w`. Content images reserve dimensions; decorative absolute backgrounds do not shift layout. The browser chooses one background size per section and loads it lazily.

OG rendering uses pinned, SHA-256-verified official TTFs in a fresh temporary directory, or `--render-font-dir` for verified offline fonts. Browser delivery uses local WOFF2 with `font-display: swap`; no page request goes to Google Fonts. Provenance/licenses are in `public/fonts/README.md`. No project image/font is uploaded externally. Trackform, artwork, and music retain their original rights.

## Verification

```bash
npm test
npm run test:browser
```

The browser runner rebuilds `release/site/`, launches an isolated muted Edge/Chrome/Chromium on a temporary loopback server, and closes both afterward. Run `npm run test:browser -- edges performance` to rebuild and select those groups; no arguments runs every group. Direct `node tests/browser/run.mjs edges` uses the existing release without rebuilding. Set `BROWSER_EXECUTABLE`/`CHROME_PATH` to select another browser; if needed install test Chromium with `npx playwright-core install chromium`. Failure screenshots have unique ignored paths under `test-results/`.

The suite covers modifier links, rapid Back/Forward, ordinary and valid-hash middle-position restoration, legacy links, visual kicker alignment, bidirectional page-turn gliding with chaining, rapid wheel bursts turning exactly one page, oversized-section reading, player sliders while gestures continue, runtime reduced motion, native keyboard/audio controls, and global Space without page movement. It also checks per-visit entrance reveals completing without animation frames, cover rotation/pause and the settled decoded cover, local background decoding, biography/genre/motto/brand content, pointer cleanup/no idle frames, visible-playing edge lifecycle, and mocked clipboard success/failure without touching system contents. Final-audit regressions add: print output revealing every section with chrome removed and black-on-white text, sections not revealing before they are entered, Home replaying its hero entrance, PageDown inside a tall section stopping at its edge, Space turning one page before any track is chosen, the open mobile menu absorbing the wheel, a failed track reporting on its own card and retrying from the player, and the dark first frame. The audit checks delivery of `/_headers` and spot-checks that `img/icon/Akiro.jpg` is not served as an image; this does not establish effective production headers or comprehensively scan source originals. Additional edge checks exercise Links/Contact entrances at four sizes, the Home cue and post-entrance parallax, navigation during resize, menu wheel/focus behavior, CDP touch queue/cancel, runtime media errors, and rejected playback. The performance group reports normal/CPU ×4 timing with blank-page comparison and asserts idle-frame shutdown, narrow-screen particle counts, and resize continuity.

The 11-size layout matrix is 320×568, 390×844, 480×800, 481×800, 768×1024, 769×1024, 844×390, 1024×768, 1280×720, 1440×900, and 1920×1080 with an expanded story and visible player. Inspect rendered screenshots alongside assertions. Design review keeps five purposeful repeated-text advisories: Music navigation/action, name/biography identity, the user-approved resonance theme, and the featured title/label repeated in the catalogue. Equal final cards and artwork hover remain deliberate choices.

Unit tests simulate media APIs to check errors, cancellation, replacement, timeout, visibility, cleanup, gain-based volume and mute, the shared mute memory, display-resolution time updates, friendly failure wording with a retained failed track, the unsupported-context path, waiting states, end-of-track replay, a late `playing` event after pause, and seeking before metadata. Safari/Android touch, audio interruption/autoplay policy, codecs, and audible output require real devices. Local tests and bundle sizes do not establish deployed LCP/INP/CLS.

## Release and hosting

```bash
npm run release
npm run preview:release
```

Release preparation builds `dist/` and replaces only `release/site/` bearing this project's generation marker. It preserves an existing local guide/preview helper and never commits, uploads, or deploys. The whole `release/` directory is git-ignored; the command creates `site/` but does not create `README.md` or `Preview.cmd`. Use `npm run preview:release` after a fresh clone; an existing Windows helper is optional. Module assets require HTTP.

Deployment requires explicit approval, then a push of the approved changes to `main` triggers Netlify's Git integration. This is the only deployment path. Do not manually upload the local build, change DNS/ESA/Netlify settings, or purge caches.

`public/_headers` ships with the build and is read by Netlify from the deploy root: hashed `/assets/*` are `immutable` for a year, fonts/images/music revalidate within a week, `/` and `/index.html` revalidate every time, and baseline security headers are set. The mainland ESA line has not been measured, so treat its edge caching as unverified.

Hosting must provide HTTPS, proper MIME types, Brotli/gzip, immutable caching for hashed assets, HTML revalidation, bounded/versioned caching for fixed filenames, and MP3 byte ranges (`206`/`Content-Range`). These are requirements, not verified live-domain settings.

---

# 开发与交付说明

## 内容与视觉

需要 Node.js `^20.19.0` 或 `>=22.12.0`，使用 `npm ci`。技术栈为 Vue 3、JavaScript、CSS 和 Vite；Sharp、Playwright Core 仅用于开发。

公共数据位于 `src/data/site.js`，对外文案保持英文。Bio 保留软件工程与 Trackform 职务，融合自然、情绪、时间、渐进运动和 resonance；曲风统一为 Future House、Deep Progressive House、Chill House、Organic House。两句格言为 “Stillness in motion.” 和 “In a world of noise, I seek resonance.”，不编造统计或项目经历。

原版照片以响应式、延迟加载的装饰层呈现，照片在分区上下边缘以收紧的渐隐带融入页面背景，分区不绘制顶部边框、并剪辑自身入场位移，相邻照片自然融合、不再生硬衔接；正文背景带细金点纹理，暗部不再像纯黑。共享材质分为暖金细边、唱片式作品框和安静 Contact/Links；Coding 面板刻意使用与整体一致的半透明表面，以等宽字体作为区分。大面板不运行动态 blur。本地字体层级：正文 Inter，两句格言与分区引言统一 Playfair 斜体，About 三段同层级文案统一 Cormorant Garamond，全部分区标题统一收敛花体 Dancing Script（用户校准：Great Vibes 过于张扬已更换；About 页面字体可多样但对应元素必须同款），Coding 与序号使用系统等宽字体，保持网格、基线与行高一致。

## 整页滑动、历史与动效

一次滚轮、方向键或 50px 滑动即整页翻页：650ms rAF glide，缓动与原站容器过渡一致（cubic-bezier(0.25, 1, 0.5, 1)）。滚轮动量在 200ms 手势窗口内合并：一次手势至多翻一页——首个事件，或手势原生滚动中分区边缘进入视口的第一个事件——其余动量被吸收，窗口之后的再次拨动才排队续页。每帧校验当前位置仍是自己上一帧写入，否则视为读者接管（滚动条拖拽、触摸、页内查找）立即让位。超出视口的长分区内部保持原生自由滚动，文档两端回落原生滚动。落点保持视觉对齐：首行文字在导航下方 20px（负 `scroll-margin-top` 加 `scroll-padding-top`）；分区最小高度包含顶部留白并减去校准的 `--section-relief`，保证末尾分区仍有对齐余量。不再使用 CSS scroll snap。

文本输入控件保留原生滚轮/键盘滚动，滑杆保留方向键；打开的移动菜单拥有滚轮与触摸手势，不会翻动背后的页面。超出视口的长分区内部，翻页键会平滑滑动一屏到分区边缘（停在可以翻页的位置），不再让浏览器直接跳到两个分区之间。logo 与 About 的 Music 面板与其他分区入口走同一条 glide 翻页；跳过链接保持即时跳转并移动焦点。翻页进行中的触摸会按住页面、松手后排队下一页。reduced motion 下后续输入使用原生滚动，分区导航即时到达，每次输入都读取当前偏好。未选择曲目时空格翻一页；选择曲目后空格始终是播放，不翻页。历史阅读位置只保存在当前文档的内存中，完整刷新后按 URL fragment 进入分区；分区导航中途 resize 会按新布局重新定位原目标。历史恢复使用不变坐标并暂时阻止旧 compositor 帧回写；已完成导航保留后续阅读位置，未完成导航保留 Forward 目标，不能把带 hash 的中段位置强制改成章节顶部。glide 帧、计时器和监听在清理与历史遍历时取消。

每个分区通过 IntersectionObserver 观察视口中间一半（上下各内缩视口高度的 25%，resize 后重建），切换 `is-revealed`；短分区停靠时露出的邻区边缘不会提前播放。每次翻页重播：up/left/right/scale/fade 以 60ms 阶梯、各 560ms 呈现，Home 主面板为 650ms；backwards 填充让完成的元素保留 hover 变换。隐藏基态仅存在于 no-preference 媒体内，CSS 入场按文档时间线完成。Home 的主面板、作品、说明与控件每次到访依次入场，`Scroll or swipe` 提示仅在 Home 活跃时运动，打印时隐藏。`useSurfaceMotion` 处理 160px 指针光效，最多排队一帧、无空闲循环，在离屏、后台及 reduced motion 时清理；图标只入场一次，播放边缘有可见性保护，复制反馈为短过渡。头像流光环与 3D 倾斜、面板上浮金辉光、平台色高光、封面缩放及导航下划线保留；粗指针使用按压反馈。粒子维持 25/8 数量、可见时逐帧绘制、DPR 1.5 上限，尺寸变化按比例保留分布；首页视差事件驱动、最多偏移 12px。

作品轮播在页面加载完成后才开始计时（加载期间换图会重启封面下载，把最大绘制推后数秒），先解码下一张再切换索引，封面与说明交叉过渡、不再硬切，说明里的总数来自数据。悬停、焦点、后台、离屏时暂停，手动选图后停止自动轮播；reduced motion 默认静态。轮播不请求音频。

音频保持按需 HTML Audio 流式播放、metadata preload、30 秒超时和并发隔离；用户操作同步阶段调用 `initAudio()`，不解码完整 MP3。音量与静音作用在分析节点之后的输出增益上：静音时可视化仍在跳动，播放器按钮与 M 键共用同一份静音记忆，元素音量只读的平台滑杆同样可用；`currentTime` 按 0.1 秒刷新，不再每帧写入。失败使用面向访客的文案，包含播放开始后发生的错误，提示在对应作品卡与播放器同时显示；加载或媒体错误保留曲目与 Retry，拒播时保留当前曲目与 Play 以便重试。分析与频谱遵守暂停、可见性和 reduced motion。播放器滑入滑出、复制提示淡入。正文预留 `--player-height` 加 `--section-relief` 的底部空间，让最后一个分区仍能对齐、页脚不被播放器遮挡。

## 素材与验证

`npm run assets -- --backgrounds-only` 生成四个非 Home 分区的 640px/1280px 背景（共八张）及 `favicon.ico`，不会更新 Home 或 PNG 图标；`--brand-only` 生成 Trackform 标识，二者互斥且不下载字体。完整命令还生成已有图片、JPEG 分享图与 ICO。原始素材（照片、封面、头像、背景、Trackform 原图与光标）统一保存在被 git 忽略的本地 `assets/`，fresh clone 不含这些输入；重新生成前需另行准备对应素材，普通构建与测试直接使用已提交的派生图。先完成裁切再 trim/缩放，保留 alpha、输出 160×119 橘红色标识，在页面以 32px 宽、0.55 透明度显示，Trackform 链接以亮金色高亮，并核验源文件哈希。浏览器字体为本地 WOFF2（Inter、Playfair 正体/斜体、Cormorant Garamond、Dancing Script 花体），来源与许可证见 `public/fonts/README.md`，两个新增字体的 OFL 文件随字体一起发布。登记的原始素材保留，派生图移除元数据。

头像名为 `akiro-320.webp` 但实际 300px，必须使用 `300w`。字体本地托管，分享图渲染采用固定版本、SHA-256 验证的官方 TTF；代理为 `http://127.0.0.1:7897`，来源见 `public/fonts/README.md`。音乐、图片和 Trackform 标识保留原有权利。

`npm test` 检查模拟媒体状态机，包括增益音量与静音、时间刷新、错误与取消、waiting、播放结束和 seek 边界。`npm run test:browser` 重新构建 release，以临时本地服务和独立静音浏览器检查导航、历史、逐页滚动、播放器、轮播、每访入场、文案、材质动效与 11 组尺寸，并检查打印、Home 重播、长分区翻页键、未选曲空格、菜单、失败重试及首帧深色。资源抽查只证明 `/_headers` 文件交付，并检查一份原头像没有作为图片发布，不代表生产响应头生效或完整扫描全部原图。边界组另测四种尺寸的 Links/Contact 入场、首页提示与入场后的视差、resize 中途导航、菜单焦点、CDP 触摸排队/取消、播放中途错误及拒播。性能组记录正常/CPU ×4 时序和空页面对照，断言离屏停止 rAF、小屏粒子数量及 resize 分布连续性。可用 `npm run test:browser -- edges performance` 构建并仅跑这两组；不传参数运行全部检查。剪贴板模拟不改写系统内容，失败截图位于已忽略的 `test-results/`。

Safari/Android 真机触控、音频策略及实际声音仍需实测；本地构建不能替代线上 Core Web Vitals。

## 交付与托管

`npm run release` 只替换带项目标识的 `release/site/`，可用 `npm run preview:release` 经 HTTP 预览；整个 `release/` 被 git 忽略，构建会保留已有说明与 Windows helper，但不会创建它们，fresh clone 使用 npm 入口。构建不会提交、上传或部署。唯一部署方式是在明确批准后将改动 push 到 `main`，触发 Netlify 的 Git 自动部署；不要手动上传、修改 DNS/ESA/Netlify 设置或清理缓存。`public/_headers` 随构建交付，请求带 hash 的 `/assets/*` 一年 immutable，字体/图片/音乐一周、HTML 每次复验，并附带基础安全响应头；须在部署后检查实际 Netlify 和境内 ESA 响应，当前文件交付不能证明线上生效。托管层需提供 HTTPS、MIME、压缩、缓存与 MP3 Range。
