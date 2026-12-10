# Font provenance and licenses / 字体来源与许可证

These unmodified Latin WOFF2 files come from the official Google Fonts service. The families match the site's original Google Fonts stylesheet. Only the Latin subsets are included. Each family is distributed under the SIL Open Font License 1.1; keep the accompanying copyright notices and license files when redistributing the fonts.

这些未经修改的 Latin WOFF2 文件来自 Google Fonts 官方服务，字体家族与网站原始 Google Fonts 样式表一致，仅保留 Latin 子集。两种字体均遵循 SIL Open Font License 1.1；分发字体时须保留对应的版权声明及许可证文件。

| Local file / 本地文件 | Recommended CSS / 建议 CSS | Official source / 官方来源 | License / 许可证 |
| --- | --- | --- | --- |
| `inter-latin.woff2` | `Inter`, normal, `400 600` | [Google Fonts Inter v20](https://fonts.gstatic.com/s/inter/v20/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa1ZL7.woff2) | `Inter-OFL.txt` |
| `playfair-display-latin.woff2` | `Playfair Display`, normal, `400 700` | [Google Fonts Playfair Display v40](https://fonts.gstatic.com/s/playfairdisplay/v40/nuFiD-vYSZviVYUb_rj3ij__anPXDTzYgA.woff2) | `Playfair-Display-OFL.txt` |
| `playfair-display-italic-latin.woff2` | `Playfair Display`, italic, `500 600` | [Google Fonts Playfair Display Italic v40](https://fonts.gstatic.com/s/playfairdisplay/v40/nuFkD-vYSZviVYUb_rj3ij__anPXDTnogkk7.woff2) | `Playfair-Display-OFL.txt` |
| `dancing-script-latin.woff2` | `Dancing Script`, normal, `400 700` | [Google Fonts Dancing Script v29](https://fonts.gstatic.com/s/dancingscript/v29/If2RXTr6YS-zF4S-kcSWSVi_szLgiuE.woff2) | `Dancing-Script-OFL.txt` |
| `cormorant-garamond-latin.woff2` | `Cormorant Garamond`, normal, `600` | [Google Fonts Cormorant Garamond v21](https://fonts.gstatic.com/s/cormorantgaramond/v21/co3umX5slCNuHLi8bLeY9MK7whWMhyjypVO7abI26QOD_iE9KnTOig.woff2) | `Cormorant-Garamond-OFL.txt` |

The binaries are variable fonts. These weight ranges describe the intended page usage and do not modify the files. A normal Playfair Display declaration of `600 700` is sufficient when only those weights are used. Use `font-display: swap` and `format('woff2')` for each face.

文件为 variable fonts，表中字重范围用于页面声明，并未修改字体文件。页面只使用 600/700 时，Playfair Display normal 可声明为 `600 700`。各字体建议使用 `font-display: swap` 和 `format('woff2')`。

Official stylesheet confirming the ranges / 用于确认字重范围的官方样式表:

<https://fonts.googleapis.com/css2?family=Inter:wght@400..600&family=Playfair+Display:ital,wght@0,400..700;1,500..600&display=swap>

Official license sources / 官方许可证来源:

- <https://raw.githubusercontent.com/google/fonts/main/ofl/inter/OFL.txt>
- <https://raw.githubusercontent.com/google/fonts/main/ofl/playfairdisplay/OFL.txt>
- <https://raw.githubusercontent.com/google/fonts/main/ofl/dancingscript/OFL.txt>
- <https://raw.githubusercontent.com/google/fonts/main/ofl/cormorantgaramond/OFL.txt>

`dancing-script-latin.woff2` SHA-256: `51acdc0e009e1d84cca6b654c4218275d8ee33dd243f3df25f7412a824a78d99`. It is the single script face for every section heading (user-calibrated: Great Vibes read too ornate and was replaced the same day).
`cormorant-garamond-latin.woff2` SHA-256: `ae062b6d5ae308e7edf61b28b07b9984bbb6e961b1f34d9b2c2f4389c33f21ea`. It is the single face for the three same-level About reading paragraphs (user-calibrated on 2026-12-10).

For OG image rendering, `scripts/optimize-assets.mjs` uses official TTF files from Google Fonts revision `4662aa00aa3cbe69de11428b65ead922c2ab9683`. Native Pango text rendering requires TTF rather than WOFF2. The script verifies pinned SHA-256 hashes, downloads only public fonts into a new temporary directory, and removes that directory after generation. Published page fonts remain WOFF2.

OG 图片渲染使用 Google Fonts revision `4662aa00aa3cbe69de11428b65ead922c2ab9683` 中的官方 TTF，因为原生 Pango 文字渲染需要 TTF。脚本验证固定 SHA-256，仅将公开字体下载至新建临时目录，生成完成后移除该目录；页面发布的字体仍为 WOFF2。

- [Inter rendering source / Inter 渲染来源](https://raw.githubusercontent.com/google/fonts/4662aa00aa3cbe69de11428b65ead922c2ab9683/ofl/inter/Inter%5Bopsz,wght%5D.ttf)
- [Playfair Display rendering source / Playfair Display 渲染来源](https://raw.githubusercontent.com/google/fonts/4662aa00aa3cbe69de11428b65ead922c2ab9683/ofl/playfairdisplay/PlayfairDisplay%5Bwght%5D.ttf)

Run `npm run assets` with `curl` available. If an explicit proxy is needed, use `npm run assets -- --proxy http://127.0.0.1:7897`. For offline rendering, `--render-font-dir DIRECTORY` accepts the verified source files named `Inter.ttf` and `PlayfairDisplay.ttf`.

确保可用 `curl` 后运行 `npm run assets`。需要显式代理时使用 `npm run assets -- --proxy http://127.0.0.1:7897`。离线渲染可通过 `--render-font-dir DIRECTORY` 指定已验证的 `Inter.ttf` 和 `PlayfairDisplay.ttf`。

Downloaded on 2026-12-06; Dancing Script and Cormorant Garamond added on 2026-12-10. Existing `cursors/` files are independent assets and remain unchanged.

下载日期：2026-12-06；Dancing Script 与 Cormorant Garamond 于 2026-12-10 补充。原有 `cursors/` 文件为独立资源，保持不变。
